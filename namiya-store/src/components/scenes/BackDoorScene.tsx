"use client";

import { useEffect, useRef, useState } from "react";
import ModalShell from "@/components/ui/ModalShell";
import SealButton from "@/components/ui/SealButton";
import { api } from "@/lib/api";
import { ApiError, getErrorMessage } from "@/lib/errors";
import { formatTime } from "@/lib/format";
import { useSound } from "@/hooks/useSound";
import { useUiStore } from "@/store/useUiStore";
import { toast } from "@/store/useToastStore";
import type { DrawLetterResponse } from "@/types/letter";
import DeskLetter from "./DeskLetter";
import DoorIllustration from "./DoorIllustration";

const CONFLICT_CODES = new Set(["CLAIM_EXPIRED", "CLAIM_INVALID", "LETTER_ALREADY_REPLIED"]);

export default function BackDoorScene({ open }: { open: boolean }) {
  const closeScene = useUiStore((state) => state.closeScene);
  const { play } = useSound();
  const [doorOpen, setDoorOpen] = useState(false);
  const [entered, setEntered] = useState(false);
  const [drawn, setDrawn] = useState<DrawLetterResponse | null>(null);
  const [unsealed, setUnsealed] = useState(false);
  const [replyContent, setReplyContent] = useState("");
  const [loadingDraw, setLoadingDraw] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [conflict, setConflict] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const resetDesk = () => {
    setDoorOpen(false);
    setEntered(false);
    setDrawn(null);
    setUnsealed(false);
    setReplyContent("");
    setConflict(false);
    setErrorMessage(null);
  };

  const releaseCurrent = () => {
    if (drawn) {
      void api.desk.release(drawn.letter.id).catch(() => undefined);
    }
  };

  const handleClose = () => {
    releaseCurrent();
    resetDesk();
    closeScene();
  };

  const handleOpenDoor = () => {
    if (doorOpen) {
      return;
    }
    play("door");
    setDoorOpen(true);
    timerRef.current = window.setTimeout(() => setEntered(true), 650);
  };

  const handleCloseDesk = () => {
    releaseCurrent();
    resetDesk();
  };

  const draw = async () => {
    if (loadingDraw) {
      return;
    }
    setLoadingDraw(true);
    setErrorMessage(null);
    try {
      const result = await api.desk.draw();
      setDrawn(result);
      setUnsealed(false);
      setReplyContent("");
      setConflict(false);
      play("paper");
    } catch (error) {
      if (error instanceof ApiError && error.code === "NO_LETTER_AVAILABLE") {
        toast("收信筐里的来信都已经被温柔回复啦。", "info");
      } else {
        toast(getErrorMessage(error), "error");
      }
    } finally {
      setLoadingDraw(false);
    }
  };

  const drawAgain = () => {
    releaseCurrent();
    setDrawn(null);
    setUnsealed(false);
    setReplyContent("");
    setConflict(false);
    setErrorMessage(null);
    void draw();
  };

  const handleUnseal = () => {
    play("paper");
    setUnsealed(true);
  };

  const handleReply = async () => {
    if (!drawn || submitting || conflict) {
      return;
    }
    const content = replyContent.trim();
    if (content.length < 10) {
      toast("再多写几句温暖的话吧，至少 10 个字。", "error");
      return;
    }
    setSubmitting(true);
    setErrorMessage(null);
    try {
      await api.desk.reply(drawn.letter.id, { content, claimToken: drawn.claimToken });
      play("seal");
      toast("回信已投回时光隧道，谢谢你的温柔。", "success");
      setDrawn(null);
      setUnsealed(false);
      setReplyContent("");
    } catch (error) {
      if (error instanceof ApiError && CONFLICT_CODES.has(error.code)) {
        setConflict(true);
        setErrorMessage(`${error.message}。你的草稿还在，可以复制保存后再换一封。`);
      } else {
        setErrorMessage(getErrorMessage(error));
        toast(getErrorMessage(error), "error");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ModalShell open={open} onClose={handleClose} className="max-w-4xl" labelledBy="backdoor-title">
      {!entered ? (
        <DoorIllustration open={doorOpen} onOpen={handleOpenDoor} />
      ) : (
        <div className="pb-2">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4 pr-24 sm:px-8">
            <div>
              <h2 id="backdoor-title" className="font-serif text-lg tracking-[0.16em] text-main">
                浪矢爷爷的书桌
              </h2>
              <p className="mt-0.5 text-[11px] text-muted">
                {drawn ? `领取有效至 ${formatTime(drawn.claimExpiresAt)}` : "收信筐里躺着陌生人的烦恼。"}
              </p>
            </div>
            <SealButton type="button" variant="ghost" onClick={handleCloseDesk}>
              掩上门
            </SealButton>
          </div>

          {!drawn ? (
            <div className="px-5 py-10 text-center sm:px-8">
              <div className="mx-auto flex size-14 items-center justify-center rounded-full border border-lamp/35 bg-lamp/10 font-serif text-xl text-lamp-glow">
                信
              </div>
              <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-muted">
                台灯暖黄，收信筐里静静躺着陌生人的烦恼。随机抽取一封，拆开读一读，再决定如何回应。
              </p>
              <p className="mx-auto mt-1 max-w-md text-[11px] leading-5 text-faint">
                每封信只会接受一封回信，先到先得；领取后请在 15 分钟内完成。
              </p>
              <SealButton type="button" variant="lamp" onClick={() => void draw()} loading={loadingDraw} className="mt-6 px-7 py-2.5">
                随机抽一封未拆封的信
              </SealButton>
            </div>
          ) : (
            <DeskLetter
              drawn={drawn}
              unsealed={unsealed}
              replyContent={replyContent}
              onReplyChange={setReplyContent}
              submitting={submitting}
              conflict={conflict}
              errorMessage={errorMessage}
              onUnseal={handleUnseal}
              onSubmit={() => void handleReply()}
              onDrawAgain={drawAgain}
            />
          )}
        </div>
      )}
    </ModalShell>
  );
}

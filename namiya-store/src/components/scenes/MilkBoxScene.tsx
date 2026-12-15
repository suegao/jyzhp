"use client";

import { useMemo, useState } from "react";
import { Inbox, RefreshCw } from "lucide-react";
import ModalShell from "@/components/ui/ModalShell";
import SealButton from "@/components/ui/SealButton";
import { useInbox } from "@/hooks/useInbox";
import { useSound } from "@/hooks/useSound";
import { getErrorMessage } from "@/lib/errors";
import { cn } from "@/lib/cn";
import { useUiStore } from "@/store/useUiStore";
import { toast } from "@/store/useToastStore";
import type { LetterView, Visibility } from "@/types/letter";
import MilkLetterCard from "./MilkLetterCard";
import ThanksDialog from "./ThanksDialog";

type Filter = "all" | "waiting" | "replied";

const FILTERS: Array<{ value: Filter; label: string }> = [
  { value: "all", label: "全部" },
  { value: "waiting", label: "等待回信" },
  { value: "replied", label: "已收到回信" },
];

export default function MilkBoxScene({ open }: { open: boolean }) {
  const closeScene = useUiStore((state) => state.closeScene);
  const openScene = useUiStore((state) => state.openScene);
  const { play } = useSound();
  const { letters, loading, error, refresh, markRead, addThanks, setVisibility } = useInbox(open);
  const [filter, setFilter] = useState<Filter>("all");
  const [readingId, setReadingId] = useState<string | null>(null);
  const [thanksTarget, setThanksTarget] = useState<LetterView | null>(null);
  const [thanksSubmitting, setThanksSubmitting] = useState(false);

  const unreadCount = useMemo(
    () => letters.filter((letter) => letter.reply && !letter.reply.readAt).length,
    [letters],
  );
  const filtered = useMemo(() => {
    if (filter === "waiting") {
      return letters.filter((letter) => letter.status === "WAITING");
    }
    if (filter === "replied") {
      return letters.filter((letter) => letter.status === "REPLIED");
    }
    return letters;
  }, [filter, letters]);

  const handleRead = async (id: string) => {
    if (readingId) {
      return;
    }
    setReadingId(id);
    try {
      await markRead(id);
      play("chime");
    } catch (readError) {
      toast(getErrorMessage(readError), "error");
    } finally {
      setReadingId(null);
    }
  };

  const handleThanksSubmit = async (message: string) => {
    if (!thanksTarget || thanksSubmitting) {
      return;
    }
    setThanksSubmitting(true);
    try {
      await addThanks(thanksTarget.id, message);
      toast("感谢卡已经夹进回信里了。", "success");
      setThanksTarget(null);
    } catch (thanksError) {
      toast(getErrorMessage(thanksError), "error");
    } finally {
      setThanksSubmitting(false);
    }
  };

  const handleVisibility = async (letter: LetterView, next: Visibility) => {
    const confirmText =
      next === "PUBLIC"
        ? "公开后，你的笔名、信件正文和回信会匿名出现在回音壁，其他游客也能读到。确定公开吗？"
        : "撤回后，这封信和回信会从回音壁消失，只保留在你的牛奶箱里。确定撤回吗？";
    if (!window.confirm(confirmText)) {
      return;
    }
    try {
      await setVisibility(letter.id, next);
      toast(next === "PUBLIC" ? "已匿名公开到回音壁。" : "已从回音壁撤回。", "success");
    } catch (visibilityError) {
      toast(getErrorMessage(visibilityError), "error");
    }
  };

  return (
    <>
      <ModalShell open={open} onClose={closeScene} className="max-w-4xl" labelledBy="milkbox-title">
        <div className="border-b border-line px-5 py-6 pr-24 sm:px-8">
          <div className="flex flex-col gap-5 md:flex-row md:items-center">
            <div className="relative mx-auto shrink-0 md:mx-0">
              <div className="h-7 w-36 rounded-t-md border border-white/25 bg-gradient-to-b from-[#2f5678] to-[#1f3b54] shadow-md">
                <div className="mx-auto mt-2 h-1 w-10 rounded-full bg-white/35" />
              </div>
              <div className="flex h-28 w-32 flex-col items-center justify-center rounded-b-md border-x border-b border-[#98adc0] bg-gradient-to-b from-[#f2f5f7] to-[#dce3e9] text-[#203c56] shadow-xl">
                <span className="text-[9px] tracking-[0.3em] opacity-60">NAMIYA</span>
                <span className="mt-1 font-serif text-sm tracking-widest">浪矢牛奶箱</span>
                <span className="mt-2 text-[10px] text-seal">
                  {unreadCount > 0 ? `${unreadCount} 封新回信` : "暂无新回信"}
                </span>
              </div>
            </div>
            <div className="flex-1 text-center md:text-left">
              <p className="text-[11px] tracking-[0.32em] text-lamp-glow/75">MILK BOX</p>
              <h2 id="milkbox-title" className="mt-1 font-serif text-2xl tracking-[0.16em] text-main">
                路边 · 牛奶箱
              </h2>
              <p className="mx-auto mt-2 max-w-md text-xs leading-6 text-muted md:mx-0">
                这里收着你自己投出去的信。收到回信后，掀开箱盖读一读；也可以写下感谢卡，或决定是否匿名公开。
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-1 md:justify-start">
                {FILTERS.map((item) => {
                  const count = item.value === "all" ? letters.length : letters.filter((letter) => letter.status === item.value.toUpperCase()).length;
                  return (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => setFilter(item.value)}
                      className={cn(
                        "rounded-full border px-3 py-1 text-[11px] transition",
                        filter === item.value
                          ? "border-lamp bg-lamp/15 text-lamp-glow"
                          : "border-line text-muted hover:border-lamp/40",
                      )}
                    >
                      {item.label} {count > 0 ? count : ""}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4 p-4 sm:p-6">
          {loading && letters.length === 0 ? (
            <p className="py-12 text-center text-xs text-muted">正在打开牛奶箱…</p>
          ) : error && letters.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm text-red-200">{error}</p>
              <SealButton type="button" variant="ghost" onClick={() => void refresh()} className="mt-4">
                <RefreshCw className="size-4" aria-hidden />
                再试一次
              </SealButton>
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-12 text-center">
              <Inbox className="mx-auto size-10 text-faint" aria-hidden />
              <p className="mt-3 text-sm text-muted">
                {letters.length === 0 ? "牛奶箱里还没有你的信。" : "这个分类里暂时没有信件。"}
              </p>
              {letters.length === 0 ? (
                <SealButton type="button" variant="lamp" onClick={() => openScene("shutter")} className="mt-5">
                  去正门投一封信
                </SealButton>
              ) : null}
            </div>
          ) : (
            filtered.map((letter) => (
              <MilkLetterCard
                key={letter.id}
                letter={letter}
                readingId={readingId}
                onRead={(id) => void handleRead(id)}
                onThanks={setThanksTarget}
                onVisibility={(item, next) => void handleVisibility(item, next)}
              />
            ))
          )}
        </div>
      </ModalShell>
      <ThanksDialog
        key={thanksTarget?.id ?? "closed"}
        open={thanksTarget !== null}
        onClose={() => setThanksTarget(null)}
        onSubmit={handleThanksSubmit}
        submitting={thanksSubmitting}
      />
    </>
  );
}

"use client";

import { BookOpen, RefreshCw } from "lucide-react";
import ModalShell from "@/components/ui/ModalShell";
import SealButton from "@/components/ui/SealButton";
import PaperSheet from "@/components/ui/PaperSheet";
import { TAG_LABELS } from "@/constants/letter";
import { useEchoWall } from "@/hooks/useEchoWall";
import { formatDateTime } from "@/lib/format";
import { useUiStore } from "@/store/useUiStore";

export default function EchoWallScene({ open }: { open: boolean }) {
  const closeScene = useUiStore((state) => state.closeScene);
  const { items, nextCursor, loading, loadingMore, error, loadMore, reload } = useEchoWall(open);

  return (
    <ModalShell open={open} onClose={closeScene} className="max-w-4xl bg-washi text-ink" labelledBy="echo-title">
      <div className="border-b border-wood/15 px-5 pb-5 pt-7 pr-24 sm:px-8 sm:pt-8">
        <p className="text-[10px] tracking-[0.32em] text-seal uppercase">MARUMITSU ARCHIVE</p>
        <h2 id="echo-title" className="mt-1 font-serif text-2xl tracking-[0.14em] sm:text-3xl">
          丸光园回音壁 · 匿名来信
        </h2>
        <p className="mt-2 max-w-2xl text-xs leading-6 text-wood/65">
          这里只收录作者主动选择公开、且已经收到回信的信件。笔名和内容都经过匿名处理，请温柔地读，不必追问是谁。
        </p>
      </div>

      <div className="space-y-4 px-4 py-5 sm:px-8 sm:py-6">
        {loading && items.length === 0 ? (
          <p className="py-14 text-center text-xs text-wood/55">正在推开回音壁的门…</p>
        ) : error && items.length === 0 ? (
          <div className="py-14 text-center">
            <p className="text-sm text-seal">{error}</p>
            <SealButton type="button" variant="paper" onClick={() => void reload()} className="mt-4">
              <RefreshCw className="size-4" aria-hidden />
              再试一次
            </SealButton>
          </div>
        ) : items.length === 0 ? (
          <div className="py-14 text-center">
            <BookOpen className="mx-auto size-10 text-wood/30" aria-hidden />
            <p className="mt-3 text-sm text-wood/65">回音壁还空着，等一封愿意被公开的信。</p>
          </div>
        ) : (
          <>
            {items.map((letter) => (
              <article
                key={letter.id}
                className="rounded-xl border border-wood/15 bg-white/45 p-4 shadow-sm sm:p-6"
              >
                <header className="flex flex-wrap items-center justify-between gap-2 border-b border-wood/15 pb-3 text-[11px] text-wood/60">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-serif text-sm font-semibold text-wood">{letter.penName}</span>
                    <span className="rounded-full bg-wood/8 px-2 py-0.5"># {TAG_LABELS[letter.tag]}</span>
                    {letter.listenOnly ? (
                      <span className="rounded-full bg-seal/10 px-2 py-0.5 text-seal">只需倾听</span>
                    ) : null}
                  </div>
                  <span>{formatDateTime(letter.repliedAt)}</span>
                </header>

                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  <div>
                    <p className="mb-1.5 text-[10px] tracking-[0.2em] text-wood/45">来信</p>
                    <p className="whitespace-pre-line text-sm leading-7 text-wood/85">{letter.content}</p>
                  </div>
                  <PaperSheet paper="XUAN" className="p-4 sm:p-5">
                    <p className="mb-2 text-[10px] tracking-[0.18em] text-seal">
                      {letter.reply.source === "AI" ? "杂货铺 · 自动回信" : "杂货铺 · 匿名值班人"}
                    </p>
                    <p className="whitespace-pre-line text-sm leading-8">{letter.reply.content}</p>
                  </PaperSheet>
                </div>
              </article>
            ))}
            {nextCursor ? (
              <div className="flex justify-center pt-2">
                <SealButton type="button" variant="paper" onClick={() => void loadMore()} loading={loadingMore}>
                  再读几封
                </SealButton>
              </div>
            ) : (
              <p className="pt-2 text-center text-[11px] text-wood/45">已经读到回音壁的尽头了。</p>
            )}
          </>
        )}
      </div>
    </ModalShell>
  );
}

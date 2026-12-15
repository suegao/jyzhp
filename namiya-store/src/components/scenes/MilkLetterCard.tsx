"use client";

import { motion } from "framer-motion";
import { Eye, EyeOff, Mail, MailOpen, Sparkles } from "lucide-react";
import PaperSheet from "@/components/ui/PaperSheet";
import SealButton from "@/components/ui/SealButton";
import { TAG_LABELS } from "@/constants/letter";
import { formatDateTime } from "@/lib/format";
import { cn } from "@/lib/cn";
import type { LetterView, Visibility } from "@/types/letter";

interface MilkLetterCardProps {
  letter: LetterView;
  readingId: string | null;
  onRead: (id: string) => void;
  onThanks: (letter: LetterView) => void;
  onVisibility: (letter: LetterView, next: Visibility) => void;
}

export default function MilkLetterCard({ letter, readingId, onRead, onThanks, onVisibility }: MilkLetterCardProps) {
  const replied = letter.status === "REPLIED" && letter.reply != null;
  const unread = replied && !letter.reply?.readAt;
  const reply = letter.reply;
  const nextVisibility: Visibility = letter.visibility === "PUBLIC" ? "PRIVATE" : "PUBLIC";

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 240, damping: 24 }}
      className={cn(
        "rounded-xl border bg-wood-deep/55 p-4 shadow-xl sm:p-5",
        unread ? "border-lamp/60" : "border-line",
      )}
    >
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3 text-[11px]">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-night-900/60 px-2.5 py-0.5 tracking-wider text-lamp-glow">
            {letter.penName}
          </span>
          <span className="text-muted"># {TAG_LABELS[letter.tag]}</span>
          {letter.listenOnly ? (
            <span className="rounded-full bg-seal/15 px-2 py-0.5 text-[10px] text-red-200">只需倾听</span>
          ) : null}
        </div>
        <span className={cn("text-[11px]", replied ? (unread ? "text-lamp-glow" : "text-emerald-300/80") : "text-faint")}>
          {replied ? (unread ? "收到新回信" : "已查收回信") : "等待回信"}
        </span>
      </header>

      <div className="mt-4">
        <p className="mb-1.5 text-[11px] text-faint">你的来信 · {formatDateTime(letter.createdAt)}</p>
        <p className="whitespace-pre-line rounded-lg border border-line bg-night-900/30 p-3.5 text-xs leading-7 text-main/90 sm:text-sm">
          {letter.content}
        </p>
      </div>

      {!replied ? (
        <p className="mt-4 flex items-start gap-2 rounded-lg border border-dashed border-lamp/25 bg-night-900/25 p-3.5 text-[11px] leading-6 text-muted">
          <Sparkles className="mt-0.5 size-4 shrink-0 text-lamp-glow" aria-hidden />
          <span>
            {letter.allowAiFallback
              ? "信件正在等待回信。若 6 小时内没有真人回复，自动回信会在 6–7 小时之间抵达。"
              : "这封信只等待真人值班人回信，不使用自动回信。请给它一点时间。"}
          </span>
        </p>
      ) : unread && reply ? (
        <div className="mt-4 flex justify-end">
          <SealButton type="button" variant="lamp" onClick={() => onRead(letter.id)} loading={readingId === letter.id}>
            <Mail className="size-4" aria-hidden />
            掀开牛奶箱盖 · 取出回信
          </SealButton>
        </div>
      ) : reply ? (
        <div className="mt-4">
          <PaperSheet paper="XUAN" className="relative p-4 sm:p-5">
            {letter.thanks ? (
              <span className="absolute right-3 top-3 flex size-12 -rotate-6 items-center justify-center rounded-sm border-2 border-seal font-seal text-sm leading-none text-seal">
                已解忧
              </span>
            ) : null}
            <div className="mb-2 flex flex-wrap items-center gap-2 text-[11px]">
              <MailOpen className="size-4 text-seal" aria-hidden />
              <span className="font-medium text-seal">
                {reply?.source === "AI" ? "杂货铺 · 自动回信" : "杂货铺 · 匿名值班人"}
              </span>
              <span className="text-wood/55">{reply ? formatDateTime(reply.createdAt) : ""}</span>
            </div>
            <p className="whitespace-pre-line pr-8 text-sm leading-8">{reply?.content}</p>
            {letter.thanks ? (
              <div className="mt-4 rounded-md bg-wood/5 px-3.5 py-2.5 text-xs leading-6 text-wood/80">
                <strong className="text-seal">你的感谢卡：</strong>
                {letter.thanks.message}
              </div>
            ) : null}
          </PaperSheet>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            {letter.thanks ? (
              <span className="text-[11px] text-faint">这张感谢卡已经夹进信里了。</span>
            ) : (
              <SealButton type="button" variant="ghost" onClick={() => onThanks(letter)}>
                留下一张感谢卡
              </SealButton>
            )}
            <button
              type="button"
              onClick={() => onVisibility(letter, nextVisibility)}
              className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-[11px] text-muted transition hover:border-lamp/50 hover:text-lamp-glow"
            >
              {letter.visibility === "PUBLIC" ? (
                <>
                  <EyeOff className="size-3.5" aria-hidden />
                  从回音壁撤回
                </>
              ) : (
                <>
                  <Eye className="size-3.5" aria-hidden />
                  匿名公开到回音壁
                </>
              )}
            </button>
          </div>
        </div>
      ) : null}
    </motion.article>
  );
}

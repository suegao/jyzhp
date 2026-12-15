"use client";

import { motion } from "framer-motion";
import { Eye, Feather, MailOpen, Stamp } from "lucide-react";
import PaperSheet from "@/components/ui/PaperSheet";
import SealButton from "@/components/ui/SealButton";
import { TAG_LABELS } from "@/constants/letter";
import { formatRelative } from "@/lib/format";
import { cn } from "@/lib/cn";
import type { DrawLetterResponse } from "@/types/letter";

interface DeskLetterProps {
  drawn: DrawLetterResponse;
  unsealed: boolean;
  replyContent: string;
  onReplyChange: (value: string) => void;
  submitting: boolean;
  conflict: boolean;
  errorMessage: string | null;
  onUnseal: () => void;
  onSubmit: () => void;
  onDrawAgain: () => void;
}

export default function DeskLetter({
  drawn,
  unsealed,
  replyContent,
  onReplyChange,
  submitting,
  conflict,
  errorMessage,
  onUnseal,
  onSubmit,
  onDrawAgain,
}: DeskLetterProps) {
  const letter = drawn.letter;

  if (!unsealed) {
    return (
      <div className="px-5 pb-8 text-center sm:px-8">
        <p className="text-[11px] tracking-[0.25em] text-lamp-glow/80">点击朱红火漆印章拆封来信</p>
        <button
          type="button"
          onClick={onUnseal}
          className="group relative mx-auto mt-7 flex h-52 w-full max-w-sm flex-col items-center justify-center rounded-lg border border-wood/40 bg-gradient-to-b from-kraft to-[#c7b392] shadow-2xl"
          aria-label="拆开来信"
        >
          <div className="absolute inset-x-6 top-5 h-24 rounded-sm bg-washi opacity-80" />
          <div className="absolute inset-x-4 top-4 h-20 rounded-t-sm border border-wood/20 bg-washi" />
          <motion.div
            className="relative z-10 mt-14 flex size-12 items-center justify-center rounded-full border-2 border-washi/50 bg-seal font-seal text-lg text-washi shadow-lg"
            whileHover={{ scale: 1.08 }}
            transition={{ type: "spring", stiffness: 300, damping: 18 }}
          >
            浪
          </motion.div>
          <span className="relative z-10 mt-4 text-xs tracking-[0.2em] text-wood/65">
            来自「{letter.penName}」· #{TAG_LABELS[letter.tag]}
          </span>
        </button>
        <div className="mt-6 flex justify-center">
          <SealButton type="button" variant="ghost" onClick={onDrawAgain} loading={submitting}>
            换一封来信
          </SealButton>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 px-5 pb-8 sm:px-8">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-lamp/20 bg-wood-deep/60 px-4 py-3 text-xs">
        <div className="flex items-center gap-2 text-muted">
          <MailOpen className="size-4 text-lamp-glow" aria-hidden />
          <span>来自「{letter.penName}」</span>
          <span className="rounded-full bg-white/8 px-2 py-0.5 text-[10px]">#{TAG_LABELS[letter.tag]}</span>
          {letter.listenOnly ? (
            <span className="rounded-full bg-seal/20 px-2 py-0.5 text-[10px] text-red-200">只需倾听</span>
          ) : null}
        </div>
        <span className="text-[11px] text-faint">{formatRelative(letter.createdAt)}</span>
      </div>

      <PaperSheet paper={letter.paper} className="p-5 sm:p-6">
        <div className="mb-3 flex items-center justify-between border-b border-current/15 pb-3 text-[11px] opacity-65">
          <span>{letter.penName}</span>
          <span>{formatRelative(letter.createdAt)}</span>
        </div>
        <p className="whitespace-pre-line text-sm leading-8 sm:text-[15px]">{letter.content}</p>
      </PaperSheet>

      {letter.listenOnly ? (
        <p className="flex items-start gap-2 rounded-lg border border-lamp/25 bg-lamp/10 px-3.5 py-2.5 text-[11px] leading-5 text-lamp-glow">
          <Eye className="mt-0.5 size-4 shrink-0" aria-hidden />
          写信的人说，此刻只需要被听见。回信时先接住感受，不必急着给建议。
        </p>
      ) : null}

      <div className="rounded-xl border border-lamp/25 bg-wood-deep/70 p-4 sm:p-5">
        <div className="mb-3 flex items-center justify-between text-xs">
          <span className="flex items-center gap-2 tracking-[0.2em] text-main">
            <Feather className="size-4 text-lamp-glow" aria-hidden />
            提笔回信
          </span>
          <span className="text-[11px] text-faint">署名：匿名值班人</span>
        </div>
        <textarea
          value={replyContent}
          onChange={(event) => onReplyChange(event.target.value)}
          rows={5}
          maxLength={1000}
          disabled={conflict}
          placeholder="请用真诚、温柔的文字回复这封来信（不少于 10 字）……"
          className="w-full resize-none rounded-lg border border-line bg-night-900/40 p-3.5 text-sm leading-7 text-main outline-none placeholder:text-faint focus:border-lamp/60 disabled:opacity-60"
        />
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <span className="text-[11px] text-faint">已写 {replyContent.trim().length} 字 · 至少 10 字</span>
          <div className="flex gap-2">
            <SealButton type="button" variant="ghost" onClick={onDrawAgain} disabled={submitting}>
              换一封
            </SealButton>
            {conflict ? null : (
              <SealButton type="button" variant="lamp" onClick={onSubmit} loading={submitting}>
                <Stamp className="size-4" aria-hidden />
                封缄回信
              </SealButton>
            )}
          </div>
        </div>
        {errorMessage ? (
          <p className={cn("mt-3 rounded-lg px-3 py-2 text-xs leading-5", "bg-seal/15 text-red-200")} role="alert">
            {errorMessage}
          </p>
        ) : null}
      </div>
    </div>
  );
}

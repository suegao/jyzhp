"use client";

import { motion } from "framer-motion";
import { CheckCircle2, Eye, EyeOff, Sparkles } from "lucide-react";
import SealButton from "@/components/ui/SealButton";
import { formatDateTime } from "@/lib/format";
import type { CreateLetterResponse } from "@/types/letter";

interface LetterReceiptProps {
  receipt: CreateLetterResponse;
  onClose: () => void;
  onGoMilkbox: () => void;
}

export default function LetterReceipt({ receipt, onClose, onGoMilkbox }: LetterReceiptProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 260, damping: 24 }}
      className="rounded-xl border border-wood/25 bg-washi p-5 text-ink shadow-inner sm:p-6"
    >
      <div className="flex items-center justify-between border-b border-dashed border-wood/25 pb-3 text-[10px] tracking-[0.3em] text-wood/60">
        <span>浪矢杂货店 · 投递凭证</span>
        <span>RECEIPT</span>
      </div>

      <div className="mt-5 flex items-start gap-3">
        <CheckCircle2 className="mt-0.5 size-6 shrink-0 text-seal" aria-hidden />
        <div>
          <h3 className="font-serif text-xl tracking-[0.12em]">信件已投入卷帘门</h3>
          <p className="mt-1.5 text-xs leading-6 text-wood/70">
            入信时间：{formatDateTime(receipt.createdAt)}
          </p>
        </div>
      </div>

      <div className="mt-5 space-y-2.5 rounded-lg border border-wood/15 bg-wood/5 p-4 text-xs leading-6 text-wood/80">
        <p className="flex items-start gap-2">
          {receipt.visibility === "PUBLIC" ? (
            <>
              <Eye className="mt-0.5 size-4 shrink-0 text-seal" aria-hidden />
              <span>收到回信后，这封信会匿名出现在回音壁；你也可以随时在牛奶箱撤回公开。</span>
            </>
          ) : (
            <>
              <EyeOff className="mt-0.5 size-4 shrink-0 text-wood/55" aria-hidden />
              <span>这封信默认保持私密，只有你自己和回信的人能看到内容。</span>
            </>
          )}
        </p>
        <p className="flex items-start gap-2">
          <Sparkles className="mt-0.5 size-4 shrink-0 text-lamp-deep" aria-hidden />
          <span>
            {receipt.allowAiFallback
              ? "若 6 小时内没有真人回信，自动回信会在 6–7 小时之间抵达；若真人先回，自动回信会自动取消。"
              : "你选择只等待真人值班人回信，这封信不会交给 AI 自动回复。"}
          </span>
        </p>
      </div>

      <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-end">
        <SealButton type="button" variant="paper" onClick={onClose}>
          回到小镇
        </SealButton>
        <SealButton type="button" variant="seal" onClick={onGoMilkbox}>
          去牛奶箱看看
        </SealButton>
      </div>
    </motion.div>
  );
}

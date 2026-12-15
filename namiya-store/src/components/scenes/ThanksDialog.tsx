"use client";

import { useState } from "react";
import ModalShell from "@/components/ui/ModalShell";
import SealButton from "@/components/ui/SealButton";

interface ThanksDialogProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (message: string) => Promise<void>;
  submitting: boolean;
}

export default function ThanksDialog({ open, onClose, onSubmit, submitting }: ThanksDialogProps) {
  const [message, setMessage] = useState("");

  const handleSubmit = async () => {
    const trimmed = message.trim();
    if (!trimmed || submitting) {
      return;
    }
    await onSubmit(trimmed);
  };

  return (
    <ModalShell open={open} onClose={onClose} className="max-w-md" labelledBy="thanks-title">
      <div className="px-6 pb-7 pt-7 sm:px-8">
        <h2 id="thanks-title" className="font-serif text-xl tracking-[0.14em] text-main">
          留下一张感谢卡
        </h2>
        <p className="mt-1.5 text-xs leading-6 text-muted">写一句简短的致谢，并盖上朱砂「已解忧」方印。</p>
        <textarea
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          rows={3}
          maxLength={100}
          placeholder="谢谢你的回信，读完之后心里平静了许多……"
          className="mt-4 w-full resize-none rounded-lg border border-line bg-night-900/40 p-3.5 text-sm leading-7 text-main outline-none placeholder:text-faint focus:border-lamp/60"
        />
        <div className="mt-2 flex items-center justify-between text-[11px] text-faint">
          <span>最多 100 字</span>
          <span>{message.trim().length} 字</span>
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <SealButton type="button" variant="ghost" onClick={onClose} disabled={submitting}>
            取消
          </SealButton>
          <SealButton type="button" variant="seal" onClick={() => void handleSubmit()} loading={submitting} disabled={!message.trim()}>
            盖上「已解忧」方印
          </SealButton>
        </div>
      </div>
    </ModalShell>
  );
}

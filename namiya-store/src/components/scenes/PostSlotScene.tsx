"use client";

import { useState } from "react";
import ModalShell from "@/components/ui/ModalShell";
import { useUiStore } from "@/store/useUiStore";
import type { CreateLetterResponse } from "@/types/letter";
import LetterForm from "./LetterForm";
import LetterReceipt from "./LetterReceipt";
import ShutterAside from "./ShutterAside";

export default function PostSlotScene({ open }: { open: boolean }) {
  const closeScene = useUiStore((state) => state.closeScene);
  const openScene = useUiStore((state) => state.openScene);
  const [receipt, setReceipt] = useState<CreateLetterResponse | null>(null);

  const handleClose = () => {
    setReceipt(null);
    closeScene();
  };

  return (
    <ModalShell open={open} onClose={handleClose} className="max-w-5xl" labelledBy="post-title">
      <div className="grid grid-cols-1 lg:grid-cols-12">
        <ShutterAside />
        <section className="p-5 pt-12 sm:p-7 sm:pt-14 lg:col-span-7">
          <h2 id="post-title" className="font-serif text-2xl tracking-[0.14em] text-main">
            正门 · 卷帘门投信口
          </h2>
          <p className="mt-1.5 text-xs leading-6 text-muted">
            写下此刻的心事。不需要写得漂亮，只要是你真正想说的。
          </p>

          {receipt ? (
            <div className="mt-6">
              <LetterReceipt
                receipt={receipt}
                onClose={handleClose}
                onGoMilkbox={() => {
                  setReceipt(null);
                  openScene("milkbox");
                }}
              />
            </div>
          ) : (
            <LetterForm onSubmitted={setReceipt} />
          )}
        </section>
      </div>
    </ModalShell>
  );
}

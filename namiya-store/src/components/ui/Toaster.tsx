"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Info, TriangleAlert } from "lucide-react";
import { useToastStore, type ToastItem } from "@/store/useToastStore";
import { cx } from "@/lib/cn";

function ToastRow({ item }: { item: ToastItem }) {
  const remove = useToastStore((state) => state.remove);

  useEffect(() => {
    const timer = window.setTimeout(() => remove(item.id), 3600);
    return () => window.clearTimeout(timer);
  }, [item.id, remove]);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 14, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 8, scale: 0.96 }}
      transition={{ type: "spring", stiffness: 300, damping: 26 }}
      className={cx(
        "pointer-events-auto flex max-w-[calc(100vw-2rem)] items-center gap-2 rounded-full border px-4 py-2 text-xs tracking-wide shadow-2xl backdrop-blur-md",
        item.tone === "error"
          ? "border-seal/40 bg-seal/90 text-washi"
          : item.tone === "success"
            ? "border-lamp/40 bg-night-800/95 text-lamp-glow"
            : "border-line bg-wood-deep/95 text-washi",
      )}
      role="status"
    >
      {item.tone === "error" ? (
        <TriangleAlert className="size-4 shrink-0" aria-hidden />
      ) : item.tone === "success" ? (
        <CheckCircle2 className="size-4 shrink-0" aria-hidden />
      ) : (
        <Info className="size-4 shrink-0" aria-hidden />
      )}
      <span>{item.message}</span>
    </motion.div>
  );
}

export default function Toaster() {
  const toasts = useToastStore((state) => state.toasts);
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-24 z-[70] flex flex-col items-center gap-2 px-4">
      <AnimatePresence initial={false}>
        {toasts.map((item) => (
          <ToastRow key={item.id} item={item} />
        ))}
      </AnimatePresence>
    </div>
  );
}

"use client";

import { motion } from "framer-motion";
import SealButton from "@/components/ui/SealButton";

interface DoorIllustrationProps {
  open: boolean;
  onOpen: () => void;
}

export default function DoorIllustration({ open, onOpen }: DoorIllustrationProps) {
  return (
    <div className="px-5 pb-8 pt-12 text-center sm:px-8">
      <p className="text-[11px] tracking-[0.32em] text-lamp-glow/75">BACK ALLEY</p>
      <h2 id="backdoor-title" className="mt-1 font-serif text-2xl tracking-[0.16em] text-main">
        后巷 · 杂货店后门
      </h2>
      <p className="mx-auto mt-2 max-w-md text-xs leading-6 text-muted">
        磨砂玻璃后透出暖黄的台灯光。推开木门，成为今晚的值班解忧人。
      </p>

      <div className="mx-auto mt-8 flex h-80 w-60 justify-center" style={{ perspective: "1000px" }}>
        <div className="relative h-full w-full">
          <div className="absolute inset-2 flex flex-col items-center justify-center rounded-t-lg bg-gradient-to-b from-lamp/30 to-wood-deep">
            <span className="rounded-full bg-lamp/85 px-3 py-1 text-[10px] tracking-[0.2em] text-wood-deep">
              台灯已点亮
            </span>
            <span className="mt-3 text-[11px] text-washi/60">收信筐在桌上等你</span>
          </div>
          <motion.button
            type="button"
            onClick={onOpen}
            aria-label="推开木门"
            className="absolute inset-0 flex flex-col items-center justify-between rounded-t-lg border border-washi/10 bg-gradient-to-b from-[#4a3628] to-[#2a1e17] px-5 py-6 shadow-2xl"
            style={{ transformOrigin: "left center", transformStyle: "preserve-3d" }}
            animate={{ rotateY: open ? -68 : 0 }}
            transition={{ type: "spring", stiffness: 110, damping: 20 }}
          >
            <div className="grid h-24 w-32 grid-cols-2 grid-rows-2 gap-0.5 rounded-sm border-2 border-wood-deep bg-lamp/25 p-1">
              <span className="rounded-[1px] bg-lamp-glow/20" />
              <span className="rounded-[1px] bg-lamp-glow/15" />
              <span className="rounded-[1px] bg-lamp-glow/15" />
              <span className="rounded-[1px] bg-lamp-glow/25" />
            </div>
            <span className="rounded border border-lamp/30 bg-wood-deep/80 px-1.5 py-2 font-serif text-[11px] tracking-[0.2em] text-washi/70">
              <span className="writing-vertical">闲人免进</span>
            </span>
            <span className="flex w-full justify-end pr-1">
              <span className="size-4 rounded-full bg-lamp shadow-[0_0_14px_rgba(245,158,11,0.9)]" />
            </span>
          </motion.button>
        </div>
      </div>

      <SealButton type="button" variant="lamp" onClick={onOpen} className="mt-8 px-7 py-2.5">
        推开木门 · 步入书桌
      </SealButton>
    </div>
  );
}

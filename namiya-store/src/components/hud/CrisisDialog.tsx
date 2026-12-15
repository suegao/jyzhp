"use client";

import { HeartHandshake, Phone } from "lucide-react";
import ModalShell from "@/components/ui/ModalShell";
import SealButton from "@/components/ui/SealButton";
import { CRISIS_RESOURCES } from "@/constants/crisis";

interface CrisisDialogProps {
  open: boolean;
  onClose: () => void;
}

export default function CrisisDialog({ open, onClose }: CrisisDialogProps) {
  return (
    <ModalShell open={open} onClose={onClose} className="max-w-lg" labelledBy="crisis-title">
      <div className="px-6 pb-7 pt-7 sm:px-8">
        <div className="flex size-11 items-center justify-center rounded-full bg-seal/15 text-seal">
          <HeartHandshake className="size-5" aria-hidden />
        </div>
        <h2 id="crisis-title" className="mt-4 font-serif text-xl leading-8 tracking-wide text-main sm:text-2xl">
          此刻你一定承受着很沉重的痛苦，请别独自扛着
        </h2>
        <p className="mt-3 text-sm leading-7 text-muted">
          杂货铺愿意安静倾听，但书信无法替代即时的专业守护。如果你感到绝望，或有伤害自己的念头，请立刻联系
          24 小时专业支持：
        </p>

        <div className="mt-5 space-y-2.5">
          {CRISIS_RESOURCES.map((resource) => (
            <a
              key={resource.number}
              href={`tel:${resource.number.replace(/[^0-9+]/g, "")}`}
              className="flex items-center justify-between gap-3 rounded-xl border border-line bg-wood-deep/50 px-4 py-3 transition hover:border-lamp/50"
            >
              <span className="flex items-center gap-2 text-xs text-muted">
                <Phone className="size-4 text-lamp-glow" aria-hidden />
                {resource.label}
              </span>
              <span className="font-serif text-base font-semibold tracking-wider text-lamp-glow">
                {resource.number}
              </span>
            </a>
          ))}
        </div>

        <p className="mt-4 text-xs leading-6 text-faint">
          如果身边有人可以陪伴，请现在就联系一位你信任的人。你不需要一个人把这些全部消化完。
        </p>

        <div className="mt-6 flex justify-end">
          <SealButton type="button" variant="ghost" onClick={onClose}>
            我在这里，慢慢说
          </SealButton>
        </div>
      </div>
    </ModalShell>
  );
}

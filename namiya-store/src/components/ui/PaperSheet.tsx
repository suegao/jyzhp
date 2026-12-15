import type { ReactNode } from "react";
import { PAPER_CLASS } from "@/constants/letter";
import type { Paper } from "@/types/letter";
import { cx } from "@/lib/cn";

interface PaperSheetProps {
  paper: Paper;
  className?: string;
  children: ReactNode;
}

export default function PaperSheet({ paper, className, children }: PaperSheetProps) {
  return (
    <div className={cx("rounded-xl border border-wood/20 shadow-inner", PAPER_CLASS[paper], className)}>
      {children}
    </div>
  );
}

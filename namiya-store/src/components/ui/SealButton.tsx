"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { cx } from "@/lib/cn";

type Variant = "seal" | "lamp" | "ghost" | "paper";

interface SealButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  loading?: boolean;
  children: ReactNode;
}

const VARIANTS: Record<Variant, string> = {
  seal: "bg-seal text-washi border-seal hover:brightness-110 shadow-lg shadow-seal/20",
  lamp: "bg-lamp text-wood-deep border-lamp hover:brightness-110 shadow-lg shadow-lamp/20 font-semibold",
  ghost: "bg-transparent text-main border-line hover:border-lamp/60 hover:text-lamp-glow",
  paper: "bg-wood/5 text-ink border-wood/25 hover:bg-wood/10",
};

export default function SealButton({
  variant = "seal",
  loading = false,
  disabled,
  className,
  children,
  ...rest
}: SealButtonProps) {
  return (
    <button
      {...rest}
      disabled={disabled || loading}
      className={cx(
        "inline-flex items-center justify-center gap-2 rounded-lg border px-4 py-2 text-xs tracking-widest transition duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-lamp/60 disabled:cursor-not-allowed disabled:opacity-50",
        VARIANTS[variant],
        className,
      )}
    >
      {loading ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
      {children}
    </button>
  );
}

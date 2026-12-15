"use client";

import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-night-900 px-6 text-center text-main">
      <p className="font-seal text-5xl text-lamp-glow">迷路了</p>
      <p className="text-sm text-muted">这条小巷今晚没有灯，回小镇看看吧。</p>
      <Link
        href="/"
        className="rounded-full border border-lamp/40 px-5 py-2 text-xs tracking-widest text-lamp-glow transition hover:bg-lamp/10"
      >
        回到小镇
      </Link>
    </main>
  );
}

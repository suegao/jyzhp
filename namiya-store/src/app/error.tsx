"use client";

import { useEffect } from "react";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-night-900 px-6 text-center text-main">
      <p className="font-seal text-5xl text-lamp-glow">灯晃了一下</p>
      <p className="text-sm text-muted">杂货铺暂时有点忙，请稍后再试。</p>
      <button
        type="button"
        onClick={reset}
        className="rounded-full border border-lamp/40 px-5 py-2 text-xs tracking-widest text-lamp-glow transition hover:bg-lamp/10"
      >
        再试一次
      </button>
    </main>
  );
}

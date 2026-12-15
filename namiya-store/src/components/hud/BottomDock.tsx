"use client";

import { SCENES } from "@/constants/scenes";
import { useAuthStore } from "@/store/useAuthStore";
import { useUiStore } from "@/store/useUiStore";
import { cn } from "@/lib/cn";

export default function BottomDock() {
  const activeScene = useUiStore((state) => state.activeScene);
  const openScene = useUiStore((state) => state.openScene);
  const unreadCount = useAuthStore((state) => state.unreadCount);

  return (
    <nav
      aria-label="小镇地标导航"
      className="glass fixed bottom-3 left-1/2 z-30 w-[calc(100vw-1.5rem)] max-w-xl -translate-x-1/2 rounded-2xl p-1.5 sm:bottom-5"
    >
      <ul className="grid grid-cols-4 gap-1">
        {SCENES.map((scene) => {
          const Icon = scene.icon;
          const active = activeScene === scene.key;
          return (
            <li key={scene.key}>
              <button
                type="button"
                onClick={() => openScene(scene.key)}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex w-full flex-col items-center gap-1 rounded-xl px-1 py-2 text-[10px] tracking-wider transition sm:flex-row sm:justify-center sm:text-xs",
                  active ? "bg-lamp/15 text-lamp-glow" : "text-muted hover:bg-white/5 hover:text-main",
                )}
              >
                <span className="relative">
                  <Icon className="size-4" aria-hidden />
                  {scene.key === "milkbox" && unreadCount > 0 ? (
                    <span className="absolute -right-1.5 -top-1 size-2 rounded-full bg-seal ring-2 ring-night-800" />
                  ) : null}
                </span>
                <span className="font-serif">{scene.shortLabel}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

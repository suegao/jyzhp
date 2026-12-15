"use client";

import { CloudRain, LogOut, Moon, Sun, Volume2, VolumeX } from "lucide-react";
import { toast } from "@/store/useToastStore";
import { useAuthStore } from "@/store/useAuthStore";
import { useUiStore } from "@/store/useUiStore";
import { getErrorMessage } from "@/lib/errors";
import { cn } from "@/lib/cn";

interface TopHudProps {
  onOpenAuth: () => void;
}

export default function TopHud({ onOpenAuth }: TopHudProps) {
  const theme = useUiStore((state) => state.theme);
  const toggleTheme = useUiStore((state) => state.toggleTheme);
  const soundEnabled = useUiStore((state) => state.soundEnabled);
  const toggleSound = useUiStore((state) => state.toggleSound);
  const rainEnabled = useUiStore((state) => state.rainEnabled);
  const toggleRain = useUiStore((state) => state.toggleRain);
  const openScene = useUiStore((state) => state.openScene);
  const user = useAuthStore((state) => state.user);
  const status = useAuthStore((state) => state.status);
  const unreadCount = useAuthStore((state) => state.unreadCount);
  const logout = useAuthStore((state) => state.logout);

  const handleLogout = async () => {
    try {
      await logout();
      toast("你已经合上灯，回到小镇。", "info");
    } catch (error) {
      toast(getErrorMessage(error), "error");
    }
  };

  const iconButton =
    "inline-flex size-9 items-center justify-center rounded-full border border-line bg-night-900/35 text-muted transition hover:border-lamp/50 hover:text-lamp-glow focus:outline-none focus-visible:ring-2 focus-visible:ring-lamp/60";

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-start justify-between gap-2 p-3 sm:p-4">
      <div className="glass pointer-events-auto flex items-center gap-3 rounded-2xl px-3 py-2 sm:px-4">
        <span className="flex size-9 items-center justify-center rounded-lg bg-seal font-seal text-xl text-washi shadow-lg">
          浪
        </span>
        <div className="min-w-0">
          <h1 className="font-serif text-sm font-semibold tracking-[0.18em] text-main sm:text-base">
            浪矢解忧杂货铺
          </h1>
          <p className="hidden text-[10px] tracking-[0.2em] text-muted sm:block">昭和小镇 · 深夜营业中</p>
        </div>
      </div>

      <div className="glass pointer-events-auto flex max-w-[calc(100vw-1.5rem)] flex-wrap items-center justify-end gap-1.5 rounded-2xl p-1.5 sm:gap-2">
        <button type="button" onClick={toggleTheme} className={iconButton} aria-label="切换昼夜">
          {theme === "night" ? <Moon className="size-4" aria-hidden /> : <Sun className="size-4" aria-hidden />}
        </button>
        <button
          type="button"
          onClick={toggleSound}
          className={cn(iconButton, !soundEnabled && "text-faint")}
          aria-label={soundEnabled ? "关闭音效" : "开启音效"}
          aria-pressed={soundEnabled}
        >
          {soundEnabled ? <Volume2 className="size-4" aria-hidden /> : <VolumeX className="size-4" aria-hidden />}
        </button>
        <button
          type="button"
          onClick={toggleRain}
          disabled={!soundEnabled}
          className={cn(iconButton, !rainEnabled && "text-faint")}
          aria-label={rainEnabled ? "关闭雨声" : "开启雨声"}
          aria-pressed={rainEnabled}
        >
          <CloudRain className="size-4" aria-hidden />
        </button>

        <span className="mx-0.5 h-6 w-px bg-line" aria-hidden />

        {status === "authenticated" && user ? (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => openScene("milkbox")}
              className="relative flex max-w-32 items-center gap-1.5 rounded-full border border-line px-2.5 py-1.5 text-[11px] text-muted transition hover:border-lamp/50 hover:text-main"
              title={user.email}
            >
              <span className="truncate">{user.email.split("@")[0]}</span>
              {unreadCount > 0 ? (
                <span className="inline-flex min-w-4 items-center justify-center rounded-full bg-seal px-1 text-[10px] font-semibold leading-4 text-washi">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              ) : null}
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className={iconButton}
              aria-label="退出登录"
              title="退出登录"
            >
              <LogOut className="size-4" aria-hidden />
            </button>
          </div>
        ) : status === "guest" ? (
          <button
            type="button"
            onClick={onOpenAuth}
            className="rounded-full border border-lamp/40 px-3 py-1.5 text-[11px] tracking-widest text-lamp-glow transition hover:bg-lamp/10"
          >
            登录 / 注册
          </button>
        ) : (
          <span className="px-2 text-[11px] text-faint">确认身份中…</span>
        )}
      </div>
    </header>
  );
}

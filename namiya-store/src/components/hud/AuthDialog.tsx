"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Mail, LockKeyhole } from "lucide-react";
import ModalShell from "@/components/ui/ModalShell";
import SealButton from "@/components/ui/SealButton";
import { useAuthStore } from "@/store/useAuthStore";
import { toast } from "@/store/useToastStore";
import { getErrorMessage } from "@/lib/errors";
import { cn } from "@/lib/cn";

interface AuthDialogProps {
  open: boolean;
  onClose: () => void;
}

export default function AuthDialog({ open, onClose }: AuthDialogProps) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const login = useAuthStore((state) => state.login);
  const register = useAuthStore((state) => state.register);
  const error = useAuthStore((state) => state.error);
  const clearError = useAuthStore((state) => state.clearError);

  useEffect(() => {
    if (open) {
      clearError();
    }
  }, [open, clearError]);

  const switchMode = (next: "login" | "register") => {
    setMode(next);
    clearError();
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) {
      return;
    }
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      toast("请先填写邮箱和密码", "error");
      return;
    }
    if (mode === "register" && password.length < 8) {
      toast("密码至少需要 8 位", "error");
      return;
    }
    setSubmitting(true);
    try {
      if (mode === "login") {
        await login(trimmedEmail, password);
        toast("欢迎回到小镇。", "success");
      } else {
        await register(trimmedEmail, password);
        toast("灯为你亮起来了。", "success");
      }
      setPassword("");
      onClose();
    } catch (submitError) {
      toast(getErrorMessage(submitError), "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ModalShell open={open} onClose={onClose} className="max-w-md" labelledBy="auth-title">
      <div className="px-6 pb-7 pt-7 sm:px-8">
        <p className="text-[10px] tracking-[0.35em] text-lamp-glow/80">WELCOME BACK</p>
        <h2 id="auth-title" className="mt-1 font-serif text-2xl tracking-[0.16em] text-main">
          {mode === "login" ? "回到杂货铺" : "在灯下留个名字"}
        </h2>
        <p className="mt-2 text-xs leading-6 text-muted">
          {mode === "login"
            ? "登录后就能投信、在后门值班，也能去牛奶箱看看有没有回信。"
            : "只需要邮箱和密码。笔名会在每次投信时单独填写，不会公开你的邮箱。"}
        </p>

        <div className="mt-5 grid grid-cols-2 rounded-lg border border-line bg-night-900/40 p-1 text-xs">
          <button
            type="button"
            onClick={() => switchMode("login")}
            className={cn(
              "rounded-md py-2 tracking-widest transition",
              mode === "login" ? "bg-lamp text-wood-deep" : "text-muted hover:text-main",
            )}
          >
            登录
          </button>
          <button
            type="button"
            onClick={() => switchMode("register")}
            className={cn(
              "rounded-md py-2 tracking-widest transition",
              mode === "register" ? "bg-lamp text-wood-deep" : "text-muted hover:text-main",
            )}
          >
            注册
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <label className="block">
            <span className="mb-1.5 block text-[11px] tracking-widest text-muted">邮箱</span>
            <span className="flex items-center gap-2 rounded-lg border border-line bg-wood-deep/60 px-3 focus-within:border-lamp/60">
              <Mail className="size-4 shrink-0 text-faint" aria-hidden />
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                autoComplete="email"
                placeholder="you@example.com"
                className="w-full bg-transparent py-2.5 text-sm text-main outline-none placeholder:text-faint"
              />
            </span>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-[11px] tracking-widest text-muted">密码</span>
            <span className="flex items-center gap-2 rounded-lg border border-line bg-wood-deep/60 px-3 focus-within:border-lamp/60">
              <LockKeyhole className="size-4 shrink-0 text-faint" aria-hidden />
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                minLength={mode === "register" ? 8 : undefined}
                maxLength={64}
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                placeholder={mode === "register" ? "至少 8 位" : "输入密码"}
                className="w-full bg-transparent py-2.5 text-sm text-main outline-none placeholder:text-faint"
              />
            </span>
          </label>

          {error ? (
            <p className="rounded-lg border border-seal/30 bg-seal/10 px-3 py-2 text-xs leading-5 text-red-200" role="alert">
              {error}
            </p>
          ) : null}

          <SealButton type="submit" variant="lamp" loading={submitting} className="w-full py-2.5">
            {mode === "login" ? "推门进去" : "点亮一盏灯"}
          </SealButton>
        </form>

        <p className="mt-4 text-[11px] leading-5 text-faint">
          首期暂不提供邮箱验证与找回密码，请先妥善记住自己的密码。
        </p>
      </div>
    </ModalShell>
  );
}

"use client";

import { useState, type FormEvent } from "react";
import { AlertCircle, Check, Feather, Shuffle } from "lucide-react";
import CrisisDialog from "@/components/hud/CrisisDialog";
import PaperSheet from "@/components/ui/PaperSheet";
import SealButton from "@/components/ui/SealButton";
import { PEN_NAMES, PAPERS, TAGS } from "@/constants/letter";
import { useCrisisCheck } from "@/hooks/useCrisisCheck";
import { useSound } from "@/hooks/useSound";
import { api } from "@/lib/api";
import { cn } from "@/lib/cn";
import { ApiError, getErrorMessage } from "@/lib/errors";
import { toast } from "@/store/useToastStore";
import type { CreateLetterResponse, Paper, Tag, Visibility } from "@/types/letter";

interface LetterFormProps {
  onSubmitted: (receipt: CreateLetterResponse) => void;
}

export default function LetterForm({ onSubmitted }: LetterFormProps) {
  const { play } = useSound();
  const [penName, setPenName] = useState<string>(
    () => PEN_NAMES[Math.floor(Math.random() * PEN_NAMES.length)],
  );
  const [paper, setPaper] = useState<Paper>("XUAN");
  const [tag, setTag] = useState<Tag>("CONFUSED");
  const [content, setContent] = useState("");
  const [listenOnly, setListenOnly] = useState(false);
  const [visibility, setVisibility] = useState<Visibility>("PRIVATE");
  const [allowAiFallback, setAllowAiFallback] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [crisisOpen, setCrisisOpen] = useState(false);
  const { triggered: crisisTriggered } = useCrisisCheck(content);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) {
      return;
    }
    const trimmed = content.trim();
    const trimmedName = penName.trim();
    if (!trimmedName) {
      toast("先留下一个匿名笔名吧", "error");
      return;
    }
    if (trimmed.length < 5) {
      toast("再多写几句心事吧，哪怕只有简短的一小段。", "error");
      return;
    }
    if (crisisTriggered) {
      setCrisisOpen(true);
      return;
    }
    setSubmitting(true);
    try {
      const result = await api.letters.create({
        penName: trimmedName,
        tag,
        paper,
        content: trimmed,
        listenOnly,
        visibility,
        allowAiFallback,
      });
      play("paper");
      onSubmitted(result);
    } catch (submitError) {
      if (submitError instanceof ApiError && submitError.code === "CRISIS_SUPPORT_REQUIRED") {
        setCrisisOpen(true);
      } else {
        toast(getErrorMessage(submitError), "error");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        {crisisTriggered ? (
          <button
            type="button"
            onClick={() => setCrisisOpen(true)}
            className="flex w-full items-start gap-2.5 rounded-xl border-l-4 border-seal bg-washi p-4 text-left text-wood shadow-lg"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0 text-seal" aria-hidden />
            <span className="text-xs leading-6">
              此刻你一定承受着很沉重的痛苦，请别独自扛着。点这里查看 24 小时心理援助热线。
            </span>
          </button>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <p className="mb-2 text-[11px] tracking-widest text-muted">选择信纸</p>
            <div className="grid grid-cols-3 gap-2">
              {PAPERS.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setPaper(item.value)}
                  className={cn(
                    "rounded-lg border py-1.5 text-xs transition",
                    paper === item.value
                      ? "border-lamp bg-lamp/15 text-lamp-glow"
                      : "border-line text-muted hover:border-lamp/40",
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 text-[11px] tracking-widest text-muted">匿名笔名</p>
            <div className="flex gap-1.5">
              <input
                value={penName}
                onChange={(event) => setPenName(event.target.value)}
                maxLength={16}
                placeholder="如：鱼店音乐人"
                className="min-w-0 flex-1 rounded-lg border border-line bg-wood-deep/60 px-3 py-1.5 text-xs text-main outline-none placeholder:text-faint focus:border-lamp/60"
              />
              <button
                type="button"
                onClick={() => setPenName(PEN_NAMES[Math.floor(Math.random() * PEN_NAMES.length)])}
                aria-label="随机笔名"
                className="inline-flex items-center gap-1 rounded-lg border border-line px-2.5 py-1.5 text-[11px] text-muted transition hover:border-lamp/50 hover:text-lamp-glow"
              >
                <Shuffle className="size-3.5" aria-hidden />
                随机
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] tracking-widest text-muted">心情</span>
          {TAGS.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setTag(item.value)}
              className={cn(
                "rounded-full border px-2.5 py-1 text-[11px] transition",
                tag === item.value
                  ? "border-lamp bg-lamp text-wood-deep"
                  : "border-line text-muted hover:border-lamp/50",
              )}
            >
              {item.label}
            </button>
          ))}
        </div>

        <PaperSheet paper={paper} className="p-4 sm:p-5">
          <div className="mb-2 flex items-center justify-between text-[10px] opacity-60">
            <span className="tracking-widest">敬启：浪矢杂货铺</span>
            <Feather className="size-3.5" aria-hidden />
          </div>
          <textarea
            value={content}
            onChange={(event) => setContent(event.target.value)}
            rows={6}
            maxLength={2000}
            placeholder="夜深了，把你的迷茫、遗憾或藏在心底的话，慢慢写下来吧……"
            className="w-full resize-none bg-transparent text-sm leading-8 tracking-wide outline-none placeholder:text-ink/40"
          />
          <div className="mt-3 flex items-center justify-between border-t border-current/15 pt-3 text-[11px] opacity-65">
            <span>已写 {content.trim().length} 字</span>
            <span>5–2000 字</span>
          </div>
        </PaperSheet>

        <div className="grid gap-2.5 text-[11px] text-muted sm:grid-cols-2">
          <label className="flex items-center gap-2 rounded-lg border border-line bg-wood-deep/40 px-3 py-2">
            <input
              type="checkbox"
              checked={listenOnly}
              onChange={(event) => setListenOnly(event.target.checked)}
              className="size-3.5 accent-lamp"
            />
            只需倾听，不用给建议
          </label>
          <div className="flex items-center gap-1 rounded-lg border border-line bg-wood-deep/40 p-1">
            {(["PRIVATE", "PUBLIC"] as Visibility[]).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setVisibility(item)}
                className={cn(
                  "flex-1 rounded-md px-2 py-1.5 transition",
                  visibility === item ? "bg-lamp/20 text-lamp-glow" : "text-muted hover:text-main",
                )}
              >
                {item === "PRIVATE" ? "保持私密" : "匿名公开"}
              </button>
            ))}
          </div>
        </div>

        <label className="flex items-start gap-2.5 rounded-lg border border-line bg-wood-deep/40 px-3 py-2.5 text-[11px] leading-5 text-muted">
          <input
            type="checkbox"
            checked={allowAiFallback}
            onChange={(event) => setAllowAiFallback(event.target.checked)}
            className="mt-0.5 size-3.5 accent-lamp"
          />
          <span>
            6 小时内没有真人回信时，允许 AI 在 6–7 小时内写一封明确标注的自动回信。取消勾选则只等待真人值班人。
          </span>
        </label>
        {visibility === "PUBLIC" ? (
          <p className="text-[11px] leading-5 text-faint">
            公开内容会展示笔名、正文和回信，请不要在信中写入真实姓名、联系方式等信息。
          </p>
        ) : null}

        <div className="flex justify-end">
          <SealButton type="submit" variant="seal" loading={submitting} className="w-full sm:w-auto">
            <Check className="size-4" aria-hidden />
            折好封缄 · 投入信口
          </SealButton>
        </div>
      </form>
      <CrisisDialog open={crisisOpen} onClose={() => setCrisisOpen(false)} />
    </>
  );
}

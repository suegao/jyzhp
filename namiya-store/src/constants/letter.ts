import type { Paper, Tag } from "@/types/letter";

export const TAGS: ReadonlyArray<{ value: Tag; label: string }> = [
  { value: "CONFUSED", label: "迷茫" },
  { value: "RELATIONSHIP", label: "感情" },
  { value: "CAREER", label: "职场" },
  { value: "FAMILY", label: "家庭" },
  { value: "JUST_TALK", label: "只是想说说" },
];

export const TAG_LABELS: Record<Tag, string> = {
  CONFUSED: "迷茫",
  RELATIONSHIP: "感情",
  CAREER: "职场",
  FAMILY: "家庭",
  JUST_TALK: "只是想说说",
};

export const PAPERS: ReadonlyArray<{ value: Paper; label: string }> = [
  { value: "XUAN", label: "宣纸" },
  { value: "KRAFT", label: "牛皮纸" },
  { value: "BLUE", label: "浅蓝笺" },
];

export const PAPER_CLASS: Record<Paper, string> = {
  XUAN: "paper-xuan",
  KRAFT: "paper-kraft",
  BLUE: "paper-blue",
};

export const PEN_NAMES = [
  "鱼店音乐人",
  "月下听风人",
  "失眠的月亮",
  "末班车乘客",
  "窗台绿萝",
  "旧书店常客",
  "雨夜拾光",
  "过期明信片",
] as const;

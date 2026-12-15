import type { LucideIcon } from "lucide-react";
import { BookOpen, DoorOpen, Mail, Milk } from "lucide-react";

export type SceneKey = "shutter" | "backdoor" | "milkbox" | "echo";

export interface SceneDefinition {
  key: SceneKey;
  label: string;
  shortLabel: string;
  subtitle: string;
  protected: boolean;
  x: number;
  y: number;
  icon: LucideIcon;
}

export const SCENES: SceneDefinition[] = [
  {
    key: "shutter",
    label: "正门 · 卷帘门投信口",
    shortLabel: "投信",
    subtitle: "把心事折好，投进铁门",
    protected: true,
    x: 701,
    y: 560,
    icon: Mail,
  },
  {
    key: "backdoor",
    label: "后巷 · 杂货店后门",
    shortLabel: "值班",
    subtitle: "推开木门，成为今晚的值班人",
    protected: true,
    x: 786,
    y: 278,
    icon: DoorOpen,
  },
  {
    key: "milkbox",
    label: "路边 · 牛奶箱",
    shortLabel: "取信",
    subtitle: "掀开箱盖，看看有没有回信",
    protected: true,
    x: 520,
    y: 545,
    icon: Milk,
  },
  {
    key: "echo",
    label: "街角 · 丸光园回音壁",
    shortLabel: "回音",
    subtitle: "读一读被温柔接住的心事",
    protected: false,
    x: 295,
    y: 472,
    icon: BookOpen,
  },
];

export const SCENE_MAP: Record<SceneKey, SceneDefinition> = SCENES.reduce(
  (acc, scene) => {
    acc[scene.key] = scene;
    return acc;
  },
  {} as Record<SceneKey, SceneDefinition>,
);

export function isSceneKey(value: string | null): value is SceneKey {
  return value === "shutter" || value === "backdoor" || value === "milkbox" || value === "echo";
}

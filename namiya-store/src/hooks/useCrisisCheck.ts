"use client";

import { useMemo } from "react";
import { CRISIS_KEYWORDS } from "@/constants/crisis";

function normalize(value: string): string {
  return value.replace(/\s+/g, "").toLowerCase();
}

export function containsCrisisKeyword(text: string): boolean {
  if (!text.trim()) {
    return false;
  }
  const normalized = normalize(text);
  return CRISIS_KEYWORDS.some((keyword) => normalized.includes(normalize(keyword)));
}

export function useCrisisCheck(text: string) {
  const triggered = useMemo(() => containsCrisisKeyword(text), [text]);
  return { triggered };
}

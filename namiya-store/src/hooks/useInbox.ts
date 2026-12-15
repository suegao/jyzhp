"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { getErrorMessage } from "@/lib/errors";
import { useAuthStore } from "@/store/useAuthStore";
import type { LetterView, Visibility } from "@/types/letter";

export function useInbox(enabled: boolean) {
  const [letters, setLetters] = useState<LetterView[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!enabled) {
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const page = await api.letters.mine({ limit: 50 });
      setLetters(page.items);
    } catch (refreshError) {
      setError(getErrorMessage(refreshError));
    } finally {
      setLoading(false);
    }
  }, [enabled]);

  useEffect(() => {
    if (enabled) {
      // 打开牛奶箱时同步一次服务器数据。
      // eslint-disable-next-line react-hooks/set-state-in-effect
      void refresh();
    } else {
      setLetters([]);
    }
  }, [enabled, refresh]);

  const markRead = useCallback(async (id: string) => {
    const updated = await api.letters.read(id);
    setLetters((current) => current.map((letter) => (letter.id === id ? updated : letter)));
    void useAuthStore.getState().refreshMe();
  }, []);

  const addThanks = useCallback(async (id: string, message: string) => {
    const updated = await api.letters.addThanks(id, message);
    setLetters((current) => current.map((letter) => (letter.id === id ? updated : letter)));
  }, []);

  const setVisibility = useCallback(async (id: string, visibility: Visibility) => {
    const updated = await api.letters.setVisibility(id, visibility);
    setLetters((current) => current.map((letter) => (letter.id === id ? updated : letter)));
  }, []);

  return { letters, loading, error, refresh, markRead, addThanks, setVisibility };
}

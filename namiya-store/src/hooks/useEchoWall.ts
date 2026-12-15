"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { getErrorMessage } from "@/lib/errors";
import type { EchoLetter } from "@/types/letter";

export function useEchoWall(enabled = true) {
  const [items, setItems] = useState<EchoLetter[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadInitial = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const page = await api.echo.page({ limit: 20 });
      setItems(page.items);
      setNextCursor(page.nextCursor);
    } catch (loadError) {
      setError(getErrorMessage(loadError));
    } finally {
      setLoading(false);
    }
  }, []);

  const loadMore = useCallback(async () => {
    if (!nextCursor || loadingMore) {
      return;
    }
    setLoadingMore(true);
    try {
      const page = await api.echo.page({ cursor: nextCursor, limit: 20 });
      setItems((current) => [...current, ...page.items]);
      setNextCursor(page.nextCursor);
    } catch (loadError) {
      setError(getErrorMessage(loadError));
    } finally {
      setLoadingMore(false);
    }
  }, [loadingMore, nextCursor]);

  useEffect(() => {
    if (enabled) {
      // 数据加载属于与外部系统同步，触发一次初始请求是预期行为。
      // eslint-disable-next-line react-hooks/set-state-in-effect
      void loadInitial();
    }
  }, [enabled, loadInitial]);

  return { items, nextCursor, loading, loadingMore, error, loadMore, reload: loadInitial };
}

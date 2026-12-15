import { API_BASE } from "@/constants/api";
import type { ApiEnvelope } from "@/types/api";
import type { AuthResponse } from "@/types/auth";

let accessToken: string | null = null;
let refreshPromise: Promise<AuthResponse | null> | null = null;
let sessionListener: ((session: AuthResponse | null) => void) | null = null;

export function getAccessToken(): string | null {
  return accessToken;
}

export function setAccessToken(token: string | null): void {
  accessToken = token;
}

export function setSessionListener(listener: ((session: AuthResponse | null) => void) | null): void {
  sessionListener = listener;
}

export async function refreshSession(): Promise<AuthResponse | null> {
  if (refreshPromise) {
    return refreshPromise;
  }
  refreshPromise = (async () => {
    try {
      const response = await fetch(`${API_BASE}/auth/refresh`, {
        method: "POST",
        credentials: "include",
        headers: { Accept: "application/json" },
        cache: "no-store",
      });
      if (!response.ok) {
        accessToken = null;
        sessionListener?.(null);
        return null;
      }
      const payload = (await response.json()) as ApiEnvelope<AuthResponse>;
      accessToken = payload.data.accessToken;
      sessionListener?.(payload.data);
      return payload.data;
    } catch {
      accessToken = null;
      sessionListener?.(null);
      return null;
    } finally {
      refreshPromise = null;
    }
  })();
  return refreshPromise;
}

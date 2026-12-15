import { create } from "zustand";
import { api } from "@/lib/api";
import { getErrorMessage } from "@/lib/errors";
import { getAccessToken, refreshSession, setAccessToken, setSessionListener } from "@/lib/session";
import type { AuthResponse, AuthUser } from "@/types/auth";

type AuthStatus = "loading" | "authenticated" | "guest";

interface AuthState {
  user: AuthUser | null;
  unreadCount: number;
  status: AuthStatus;
  error: string | null;
  initialize: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshMe: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  unreadCount: 0,
  status: "loading",
  error: null,
  initialize: async () => {
    setSessionListener((session: AuthResponse | null) => {
      if (session) {
        set({ user: session.user, status: "authenticated", error: null });
      } else {
        set({ user: null, unreadCount: 0, status: "guest" });
      }
    });
    if (getAccessToken()) {
      try {
        await get().refreshMe();
        set({ status: "authenticated" });
        return;
      } catch {
        // 继续尝试用 refresh cookie 恢复会话。
      }
    }
    const restored = await refreshSession();
    if (restored) {
      set({ user: restored.user, status: "authenticated", error: null });
      await get().refreshMe().catch(() => undefined);
    } else {
      set({ user: null, unreadCount: 0, status: "guest" });
    }
  },
  login: async (email, password) => {
    set({ error: null });
    try {
      const session = await api.auth.login(email, password);
      set({ user: session.user, status: "authenticated", error: null });
      await get().refreshMe().catch(() => undefined);
    } catch (error) {
      const message = getErrorMessage(error);
      set({ error: message });
      throw error;
    }
  },
  register: async (email, password) => {
    set({ error: null });
    try {
      const session = await api.auth.register(email, password);
      set({ user: session.user, status: "authenticated", unreadCount: 0, error: null });
    } catch (error) {
      const message = getErrorMessage(error);
      set({ error: message });
      throw error;
    }
  },
  logout: async () => {
    try {
      await api.auth.logout();
    } catch {
      setAccessToken(null);
    } finally {
      set({ user: null, unreadCount: 0, status: "guest", error: null });
    }
  },
  refreshMe: async () => {
    if (get().status === "guest") {
      return;
    }
    try {
      const me = await api.auth.me();
      set({ user: me.user, unreadCount: me.unreadCount, status: "authenticated" });
    } catch (error) {
      if (get().status === "authenticated") {
        set({ error: getErrorMessage(error) });
      }
    }
  },
  clearError: () => set({ error: null }),
}));

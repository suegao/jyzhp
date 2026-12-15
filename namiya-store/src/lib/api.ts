import { API_BASE } from "@/constants/api";
import type { ApiEnvelope, ApiErrorEnvelope } from "@/types/api";
import type { AuthResponse, MeResponse } from "@/types/auth";
import type {
  CursorPage,
  CreateLetterRequest,
  CreateLetterResponse,
  DrawLetterResponse,
  EchoLetter,
  LetterStatus,
  LetterView,
  ReplyRequest,
  ReplyResponse,
  UnreadCountResponse,
  Visibility,
} from "@/types/letter";
import { ApiError } from "./errors";
import { getAccessToken, refreshSession, setAccessToken } from "./session";

interface RequestOptions extends RequestInit {
  auth?: boolean;
  skipRefresh?: boolean;
}

function queryString(params: Record<string, string | number | null | undefined>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== null && value !== undefined && value !== "") {
      search.set(key, String(value));
    }
  }
  const text = search.toString();
  return text ? `?${text}` : "";
}

async function readError(response: Response): Promise<ApiError> {
  let payload: ApiErrorEnvelope | null = null;
  try {
    payload = (await response.json()) as ApiErrorEnvelope;
  } catch {
    payload = null;
  }
  const detail = payload?.error;
  return new ApiError(
    detail?.message ?? "杂货铺暂时有点忙，请稍后再试",
    detail?.code ?? "UNKNOWN",
    response.status,
    detail?.fields,
    detail?.details,
  );
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { auth = true, skipRefresh = false, ...init } = options;

  const execute = async (): Promise<Response> => {
    const headers = new Headers(init.headers);
    if (!headers.has("Accept")) {
      headers.set("Accept", "application/json");
    }
    if (init.body && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }
    if (auth) {
      const token = getAccessToken();
      if (token) {
        headers.set("Authorization", `Bearer ${token}`);
      }
    }
    return fetch(`${API_BASE}${path}`, {
      ...init,
      headers,
      credentials: "include",
      cache: "no-store",
    });
  };

  let response = await execute();
  if (response.status === 401 && auth && !skipRefresh) {
    const refreshed = await refreshSession();
    if (refreshed) {
      response = await execute();
    }
  }
  if (!response.ok) {
    throw await readError(response);
  }
  const payload = (await response.json()) as ApiEnvelope<T>;
  return payload.data;
}

export const api = {
  auth: {
    async register(email: string, password: string): Promise<AuthResponse> {
      const result = await apiRequest<AuthResponse>("/auth/register", {
        method: "POST",
        auth: false,
        skipRefresh: true,
        body: JSON.stringify({ email, password }),
      });
      setAccessToken(result.accessToken);
      return result;
    },
    async login(email: string, password: string): Promise<AuthResponse> {
      const result = await apiRequest<AuthResponse>("/auth/login", {
        method: "POST",
        auth: false,
        skipRefresh: true,
        body: JSON.stringify({ email, password }),
      });
      setAccessToken(result.accessToken);
      return result;
    },
    async logout(): Promise<void> {
      try {
        await apiRequest<void>("/auth/logout", { method: "POST", auth: false, skipRefresh: true });
      } finally {
        setAccessToken(null);
      }
    },
    me(): Promise<MeResponse> {
      return apiRequest<MeResponse>("/auth/me");
    },
  },
  letters: {
    create(input: CreateLetterRequest): Promise<CreateLetterResponse> {
      return apiRequest<CreateLetterResponse>("/letters", {
        method: "POST",
        body: JSON.stringify(input),
      });
    },
    mine(params: { status?: LetterStatus; cursor?: string | null; limit?: number } = {}): Promise<
      CursorPage<LetterView>
    > {
      return apiRequest<CursorPage<LetterView>>(
        `/letters/mine${queryString({
          status: params.status,
          cursor: params.cursor,
          limit: params.limit ?? 50,
        })}`,
      );
    },
    read(id: string): Promise<LetterView> {
      return apiRequest<LetterView>(`/letters/${id}/read`, { method: "POST" });
    },
    addThanks(id: string, message: string): Promise<LetterView> {
      return apiRequest<LetterView>(`/letters/${id}/thanks`, {
        method: "POST",
        body: JSON.stringify({ message }),
      });
    },
    setVisibility(id: string, visibility: Visibility): Promise<LetterView> {
      return apiRequest<LetterView>(`/letters/${id}/visibility`, {
        method: "PATCH",
        body: JSON.stringify({ visibility }),
      });
    },
    unreadCount(): Promise<UnreadCountResponse> {
      return apiRequest<UnreadCountResponse>("/letters/unread-count");
    },
  },
  desk: {
    draw(): Promise<DrawLetterResponse> {
      return apiRequest<DrawLetterResponse>("/desk/draw", { method: "POST" });
    },
    release(id: string): Promise<void> {
      return apiRequest<void>(`/desk/letters/${id}/release`, { method: "POST" });
    },
    reply(id: string, input: ReplyRequest): Promise<ReplyResponse> {
      return apiRequest<ReplyResponse>(`/desk/letters/${id}/reply`, {
        method: "POST",
        body: JSON.stringify(input),
      });
    },
  },
  echo: {
    page(params: { cursor?: string | null; limit?: number } = {}): Promise<CursorPage<EchoLetter>> {
      return apiRequest<CursorPage<EchoLetter>>(
        `/echo-wall${queryString({ cursor: params.cursor, limit: params.limit ?? 20 })}`,
        { auth: false, skipRefresh: true },
      );
    },
  },
};

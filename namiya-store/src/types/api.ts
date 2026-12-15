export interface ApiEnvelope<T> {
  data: T;
  requestId: string;
}

export interface ApiErrorDetail {
  code: string;
  message: string;
  fields?: Record<string, string> | null;
  details?: unknown;
}

export interface ApiErrorEnvelope {
  error: ApiErrorDetail;
  requestId: string;
}

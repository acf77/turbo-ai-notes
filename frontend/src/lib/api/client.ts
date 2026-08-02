import { safeAwait, type SafeResult } from "@/lib/safe-await";
import {
  ACCESS_COOKIE,
  REFRESH_COOKIE,
  getAccessToken,
  getRefreshToken,
} from "@/lib/auth/cookies";
import type { ApiErrorBody } from "@/lib/api/types";

export class ApiError extends Error {
  status: number;
  body: ApiErrorBody | null;

  constructor(message: string, status: number, body: ApiErrorBody | null = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.body = body;
  }
}

type HttpMethod = "GET" | "POST" | "PATCH" | "PUT" | "DELETE";

type ApiOptions = {
  body?: unknown;
  headers?: HeadersInit;
  auth?: boolean;
  /** Skip automatic token refresh retry */
  skipRefresh?: boolean;
  token?: string;
};

function getApiBaseUrl(): string {
  return process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";
}

async function parseBody(response: Response): Promise<unknown> {
  if (response.status === 204) return null;
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

async function refreshAccessToken(): Promise<string | null> {
  const refresh = await getRefreshToken();
  if (!refresh) return null;

  const response = await fetch(`${getApiBaseUrl()}/api/auth/refresh/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh }),
    cache: "no-store",
  });

  if (!response.ok) return null;
  const data = (await response.json()) as { access: string; refresh?: string };

  const { cookies } = await import("next/headers");
  const jar = await cookies();
  jar.set(ACCESS_COOKIE, data.access, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  });
  if (data.refresh) {
    jar.set(REFRESH_COOKIE, data.refresh, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
    });
  }
  return data.access;
}

async function request<T>(
  method: HttpMethod,
  url: string,
  options: ApiOptions = {},
): Promise<T> {
  const { body, headers, auth = true, skipRefresh = false, token } = options;
  const access = token ?? (auth ? await getAccessToken() : undefined);

  const response = await fetch(`${getApiBaseUrl()}${url}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(access ? { Authorization: `Bearer ${access}` } : {}),
      ...headers,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: "no-store",
  });

  if (response.status === 401 && auth && !skipRefresh) {
    const newAccess = await refreshAccessToken();
    if (newAccess) {
      return request<T>(method, url, { ...options, token: newAccess, skipRefresh: true });
    }
  }

  const payload = await parseBody(response);

  if (!response.ok) {
    const errorBody = (payload && typeof payload === "object" ? payload : null) as ApiErrorBody | null;
    const message =
      (errorBody && typeof errorBody.detail === "string" && errorBody.detail) ||
      `Request failed with status ${response.status}`;
    throw new ApiError(message, response.status, errorBody);
  }

  return payload as T;
}

async function call<T>(
  method: HttpMethod,
  url: string,
  options?: ApiOptions,
): Promise<SafeResult<T>> {
  return safeAwait(request<T>(method, url, options));
}

export const api = {
  get: <T>(url: string, options?: ApiOptions) => call<T>("GET", url, options),
  post: <T>(url: string, options?: ApiOptions) => call<T>("POST", url, options),
  patch: <T>(url: string, options?: ApiOptions) => call<T>("PATCH", url, options),
  put: <T>(url: string, options?: ApiOptions) => call<T>("PUT", url, options),
  delete: <T>(url: string, options?: ApiOptions) => call<T>("DELETE", url, options),
};

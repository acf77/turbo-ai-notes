import { api } from "@/lib/api/client";
import type { AuthTokens, LoginResponse, User } from "@/lib/api/types";

export function register(email: string, password: string) {
  return api.post<AuthTokens>("/api/auth/register/", {
    body: { email, password },
    auth: false,
  });
}

export function login(email: string, password: string) {
  return api.post<LoginResponse>("/api/auth/login/", {
    body: { email, password },
    auth: false,
  });
}

export function logout(refresh: string) {
  return api.post<null>("/api/auth/logout/", {
    body: { refresh },
  });
}

export function getMe() {
  return api.get<User>("/api/auth/me/");
}

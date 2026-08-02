"use server";

import { redirect } from "next/navigation";

import * as authApi from "@/lib/api/auth";
import {
  clearAuthCookies,
  getAccessToken,
  getRefreshToken,
  setAuthCookies,
} from "@/lib/auth/cookies";

export async function registerAction(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  const [data, error] = await authApi.register(email, password);
  if (error || !data) {
    return { error: error?.message ?? "Unable to create account." };
  }

  await setAuthCookies(data.access, data.refresh);
  redirect("/");
}

export async function loginAction(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  const [data, error] = await authApi.login(email, password);
  if (error || !data) {
    return { error: error?.message ?? "Invalid email or password." };
  }

  await setAuthCookies(data.access, data.refresh);
  redirect("/");
}

export async function logoutAction() {
  const refresh = await getRefreshToken();
  if (refresh) {
    await authApi.logout(refresh);
  }
  await clearAuthCookies();
  redirect("/login");
}

export async function requireAuth() {
  const access = await getAccessToken();
  if (!access) {
    redirect("/login");
  }
  return access;
}

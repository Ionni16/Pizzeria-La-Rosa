"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_COOKIE, API_BASE } from "@/lib/api/config";

export type LoginState = { error: string | null };

export async function loginAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "Inserisci email e password." };

  let res: Response;
  try {
    res = await fetch(`${API_BASE}/api/admin/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });
  } catch {
    return { error: "Server non raggiungibile, riprova tra poco." };
  }

  const json = (await res.json().catch(() => ({}))) as { token?: string; expires_at?: number; error?: string };
  if (!res.ok || !json.token) {
    if (res.status === 429) return { error: json.error || "Troppi tentativi, riprova più tardi." };
    return { error: "Email o password non corretti." };
  }

  const maxAge = Math.max(60, (json.expires_at ?? 0) - Math.floor(Date.now() / 1000));
  const store = await cookies();
  store.set(ADMIN_COOKIE, json.token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge,
  });

  redirect("/admin");
}

export async function logoutAction() {
  const store = await cookies();
  store.delete(ADMIN_COOKIE);
  redirect("/admin/login");
}

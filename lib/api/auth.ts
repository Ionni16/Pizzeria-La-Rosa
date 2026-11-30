// lib/api/auth.ts
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_COOKIE, API_BASE } from "./config";
import { createAdminDb, type AdminDb } from "./db";

export type AdminProfile = { id: string; email: string | null; is_admin: boolean };
export type AdminContext = { db: AdminDb; token: string; profile: AdminProfile };

export async function getAdminToken(): Promise<string | null> {
  const store = await cookies();
  return store.get(ADMIN_COOKIE)?.value || null;
}

/** Verifica il token presso l'API (una volta per richiesta). */
const verifyToken = cache(async (token: string): Promise<AdminProfile | null> => {
  try {
    const res = await fetch(`${API_BASE}/api/admin/me`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { profile?: AdminProfile };
    return json.profile?.is_admin ? json.profile : null;
  } catch {
    return null;
  }
});

export async function getOptionalAdmin(): Promise<AdminContext | null> {
  const token = await getAdminToken();
  if (!token) return null;
  const profile = await verifyToken(token);
  if (!profile) return null;
  return { db: createAdminDb(token), token, profile };
}

export async function requireAdmin(): Promise<AdminContext> {
  const ctx = await getOptionalAdmin();
  if (!ctx) redirect("/admin/login");
  return ctx;
}

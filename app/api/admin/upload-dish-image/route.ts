// app/api/admin/upload-dish-image/route.ts
// Restituisce un ticket di upload (10 minuti) per caricare la foto direttamente sull'API:
// così le foto grandi (fino a 15 MB) non passano dal limite di dimensione delle funzioni Vercel.
import { NextResponse } from "next/server";
import { getOptionalAdmin } from "@/lib/api/auth";
import { API_BASE } from "@/lib/api/config";

export async function POST() {
  const admin = await getOptionalAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const res = await fetch(`${API_BASE}/api/admin/upload-ticket`, {
    method: "POST",
    headers: { Authorization: `Bearer ${admin.token}` },
    cache: "no-store",
  });
  const json = (await res.json().catch(() => ({}))) as { ticket?: string; upload_url?: string; error?: string };
  if (!res.ok || !json.ticket) {
    return NextResponse.json({ error: json.error || "Upload non disponibile" }, { status: res.status || 500 });
  }
  return NextResponse.json({ ticket: json.ticket, upload_url: json.upload_url }, { headers: { "Cache-Control": "no-store" } });
}

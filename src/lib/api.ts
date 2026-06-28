import { headers } from "next/headers";

import type { MatchesPayload } from "@/types";

/** Resolve an absolute base URL for server-side fetches to our own API routes. */
export async function getBaseUrl(): Promise<string> {
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? "http";
  return `${proto}://${host}`;
}

/**
 * Fetch the day's matches from the /api/matches Route Handler.
 * Demonstrates Server Component → API Route data fetching required by the brief.
 */
export async function fetchMatches(): Promise<MatchesPayload> {
  const base = await getBaseUrl();
  const res = await fetch(`${base}/api/matches`, { cache: "no-store" });
  if (!res.ok) throw new Error("No se pudieron cargar los partidos");
  return res.json();
}

import "server-only";
import { headers } from "next/headers";

type Window = { count: number; resetAt: number };
const windows = new Map<string, Window>();

/**
 * Best-effort, per-server-instance rate limit for sensitive actions, layered
 * on top of Supabase Auth's own rate limits (which are the authoritative
 * limit for sign-in, sign-up, password reset and email resends).
 * For multi-instance deployments, back this with a shared store.
 */
export async function rateLimit(action: string, { limit, windowMs }: { limit: number; windowMs: number }) {
  const headerList = await headers();
  const ip =
    headerList.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    headerList.get("x-real-ip") ||
    "unknown";
  const key = `${action}:${ip}`;
  const now = Date.now();

  if (windows.size > 10_000) {
    for (const [k, w] of windows) if (w.resetAt <= now) windows.delete(k);
  }

  const current = windows.get(key);
  if (!current || current.resetAt <= now) {
    windows.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true as const };
  }
  current.count += 1;
  return current.count > limit ? { ok: false as const } : { ok: true as const };
}

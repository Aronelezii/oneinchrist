import "server-only";
import { createServerClient } from "@supabase/ssr";
import { io } from "next/cache";
import { cookies } from "next/headers";
import type { Database } from "./database.types";
import { applySessionMode } from "./cookies";
import { getSupabaseEnv, SESSION_MODE_COOKIE } from "./env";

export class SupabaseNotConfiguredError extends Error {
  constructor() {
    super("Supabase is not configured");
    this.name = "SupabaseNotConfiguredError";
  }
}

/**
 * Supabase client for Server Components, Server Actions and Route Handlers.
 * It acts as the signed-in user, so every query is subject to RLS.
 * Create a new client per request; never share one between requests.
 */
export async function createClient(options: { sessionOnly?: boolean } = {}) {
  const env = getSupabaseEnv();
  if (!env) throw new SupabaseNotConfiguredError();
  const cookieStore = await cookies();
  // The client reads the clock to check the session. When Next.js prepares a
  // link in advance, cookies are available but the time is not; wait for the
  // real request.
  await io();
  const sessionOnly = options.sessionOnly ?? cookieStore.get(SESSION_MODE_COOKIE)?.value === "browser";

  return createServerClient<Database>(env.url, env.key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options: cookieOptions } of cookiesToSet) {
            cookieStore.set(name, value, applySessionMode(cookieOptions, sessionOnly));
          }
        } catch {
          // Called from a Server Component, where cookies are read-only.
          // The proxy refreshes the session, so this is safe to ignore.
        }
      },
    },
  });
}

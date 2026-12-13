import { createServerClient } from "@supabase/ssr";
import type { NextRequest, NextResponse } from "next/server";
import type { Database } from "./database.types";
import { applySessionMode } from "./cookies";
import { getSupabaseEnv, SESSION_MODE_COOKIE } from "./env";

/**
 * Refreshes the Supabase session on every matched request and writes any
 * updated auth cookies onto `response`. Returns the verified user id, if any.
 */
export async function updateSession(request: NextRequest, response: NextResponse) {
  const env = getSupabaseEnv();
  if (!env) return { userId: null as string | null };

  const sessionOnly = request.cookies.get(SESSION_MODE_COOKIE)?.value === "browser";
  const supabase = createServerClient<Database>(env.url, env.key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        for (const { name, value, options } of cookiesToSet) {
          request.cookies.set(name, value);
          response.cookies.set(name, value, applySessionMode(options, sessionOnly));
        }
        for (const [key, value] of Object.entries(headers)) {
          response.headers.set(key, value);
        }
      },
    },
  });

  // Do not add code between creating the client and this call: getClaims()
  // validates the JWT and refreshes an expired session.
  const { data } = await supabase.auth.getClaims();
  return { userId: (data?.claims?.sub as string | undefined) ?? null };
}

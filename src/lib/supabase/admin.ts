import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";
import { getSupabaseEnv } from "./env";

/**
 * Privileged client using the secret (service-role) key. It bypasses Row
 * Level Security, so use it only in server code, only after authorizing the
 * caller, and only for operations that cannot be done as the user
 * (currently: deleting an auth account).
 *
 * `server-only` makes the build fail if this module is ever imported into
 * client code, and the key has no NEXT_PUBLIC_ prefix, so Next.js never
 * inlines it into browser bundles.
 */
export function createAdminClient() {
  const env = getSupabaseEnv();
  const secret = process.env.SUPABASE_SECRET_KEY;
  if (!env || !secret) return null;
  return createClient<Database>(env.url, secret, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}

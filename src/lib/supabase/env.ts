/**
 * Supabase connection settings. Only the public URL and the publishable
 * (anon) key are read here; they are safe to expose to browsers because
 * Row Level Security protects the data. The secret key lives in admin.ts.
 */
export function getSupabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/+$/, "");
  // The publishable key (sb_publishable_…) is preferred; the legacy anon
  // JWT key works the same way and is accepted as a fallback.
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return { url, key };
}

/** True when the Supabase environment variables are present. */
export function isSupabaseConfigured() {
  return getSupabaseEnv() !== null;
}

/** Public URL of a file in the `avatars` bucket, or null. */
export function avatarUrl(path: string | null | undefined) {
  const env = getSupabaseEnv();
  if (!path || !env) return null;
  return `${env.url}/storage/v1/object/public/avatars/${path}`;
}

/** Name of the cookie that marks a "don't remember me" browser-session login. */
export const SESSION_MODE_COOKIE = "oic_session_mode";

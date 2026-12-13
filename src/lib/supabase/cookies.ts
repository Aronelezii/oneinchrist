import type { CookieOptions } from "@supabase/ssr";

/**
 * When the user did not tick "Remember me", auth cookies are written as
 * browser-session cookies (no Max-Age/Expires) so they end when the browser
 * closes. Supabase refreshes tokens server-side, so this is applied wherever
 * cookies are written.
 */
export function applySessionMode(options: CookieOptions, sessionOnly: boolean): CookieOptions {
  if (!sessionOnly) return options;
  const rest = { ...options };
  delete rest.maxAge;
  delete rest.expires;
  return rest;
}

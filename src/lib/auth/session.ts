import "server-only";
import { getLocale } from "next-intl/server";
import { cache } from "react";
import { redirect } from "@/i18n/navigation";
import type { AppRole, Database } from "@/lib/supabase/database.types";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { accountRoutes, authRoutes } from "@/lib/site";

/**
 * Data Access Layer: the only place that reads the session. Every protected
 * page and every Server Action calls these helpers, so authorization never
 * depends on the proxy or on what the browser shows.
 */

export type SessionUser = { id: string; email: string };
export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type Settings = Database["public"]["Tables"]["user_settings"]["Row"];
export type Account = {
  user: SessionUser;
  profile: Profile;
  settings: Settings;
  roles: AppRole[];
};

/** The verified signed-in user for this request, or null. */
export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  if (!isSupabaseConfigured()) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims?.sub) return null;
  return { id: data.claims.sub, email: typeof data.claims.email === "string" ? data.claims.email : "" };
});

/**
 * Email verification state of the signed-in user, read from Supabase Auth
 * (getUser asks the auth server), never from the URL or the browser.
 */
export async function getEmailVerification(): Promise<{ signedIn: boolean; verified: boolean }> {
  if (!isSupabaseConfigured()) return { signedIn: false, verified: false };
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return { signedIn: false, verified: false };
  return { signedIn: true, verified: Boolean(data.user.email_confirmed_at) };
}

async function redirectToLogin(nextPath?: string): Promise<never> {
  const locale = await getLocale();
  const query = nextPath ? `?next=${encodeURIComponent(nextPath)}` : "";
  return redirect({ href: `${authRoutes.login}${query}`, locale });
}

/** The signed-in user, or a redirect to the login page. */
export async function requireUser(nextPath?: string): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) return redirectToLogin(nextPath);
  return user;
}

/** Profile, settings and roles of the signed-in user (read through RLS). */
export const getAccount = cache(async (): Promise<Account | null> => {
  const user = await getSessionUser();
  if (!user) return null;
  const supabase = await createClient();
  const [profile, settings, roles] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).single(),
    supabase.from("user_settings").select("*").eq("user_id", user.id).single(),
    supabase.from("user_roles").select("role").eq("user_id", user.id),
  ]);
  if (profile.error || settings.error || !profile.data || !settings.data) return null;
  return {
    user,
    profile: profile.data,
    settings: settings.data,
    roles: (roles.data ?? []).map((r) => r.role),
  };
});

/** The signed-in account, or a redirect to the login page. */
export async function requireAccount(nextPath?: string): Promise<Account> {
  const account = await getAccount();
  if (!account) return redirectToLogin(nextPath);
  return account;
}

/** Where to send a user right after signing in. */
export function homeFor(profile: Pick<Profile, "onboarding_completed_at">) {
  return profile.onboarding_completed_at ? accountRoutes.dashboard : accountRoutes.onboarding;
}

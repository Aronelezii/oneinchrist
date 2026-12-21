"use server";

import { cookies } from "next/headers";
import { getLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { authErrorKey } from "@/lib/auth/errors";
import { errorState, type FormState } from "@/lib/auth/form-state";
import { rateLimit } from "@/lib/auth/rate-limit";
import { safeNextPath } from "@/lib/auth/redirects";
import { homeFor, requireUser } from "@/lib/auth/session";
import { RECOVERY_COOKIE, hasRecoveryGrant } from "@/lib/auth/recovery";
import { isSupabaseConfigured, SESSION_MODE_COOKIE } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { authConfirmPath, authRoutes, siteConfig } from "@/lib/site";
import {
  emailOnlySchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
} from "@/lib/validation/auth";
import { formToObject, toFieldErrors } from "@/lib/validation/shared";

/** Short-lived cookie remembering which address a verification email went to. */
const PENDING_EMAIL_COOKIE = "oic_pending_email";
const secureCookies = process.env.NODE_ENV === "production";

const confirmUrl = (next?: string) =>
  `${siteConfig.url}${authConfirmPath}${next ? `?next=${encodeURIComponent(next)}` : ""}`;

async function go(href: string): Promise<never> {
  return redirect({ href, locale: await getLocale() });
}

async function rememberPendingEmail(email: string) {
  (await cookies()).set(PENDING_EMAIL_COOKIE, email, {
    httpOnly: true,
    sameSite: "lax",
    secure: secureCookies,
    maxAge: 60 * 60,
    path: "/",
  });
}

/** The address a verification email was last sent to from this browser. */
export async function getPendingEmail() {
  return (await cookies()).get(PENDING_EMAIL_COOKIE)?.value ?? "";
}

// -----------------------------------------------------------------------------
// Register
// -----------------------------------------------------------------------------
export type RegisterField =
  | "firstName"
  | "lastName"
  | "email"
  | "password"
  | "confirmPassword"
  | "acceptTerms"
  | "acceptPrivacy";

export async function signUpAction(_prev: FormState<RegisterField>, formData: FormData): Promise<FormState<RegisterField>> {
  const raw = formToObject(formData, ["acceptTerms", "acceptPrivacy"]);
  const values = {
    firstName: String(raw.firstName ?? ""),
    lastName: String(raw.lastName ?? ""),
    email: String(raw.email ?? ""),
  };

  const parsed = registerSchema.safeParse(raw);
  if (!parsed.success) {
    return { status: "error", fieldErrors: toFieldErrors(parsed.error), values, submittedAt: Date.now() };
  }
  if (!isSupabaseConfigured()) return errorState("notConfigured", values);
  if (!(await rateLimit("sign-up", { limit: 5, windowMs: 10 * 60_000 })).ok) return errorState("rateLimited", values);

  const { firstName, lastName, email, password, timezone } = parsed.data;
  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: confirmUrl(),
      // Read once by the database trigger that creates the profile.
      data: {
        first_name: firstName,
        last_name: lastName,
        timezone,
        preferred_language: await getLocale(),
        accepted_terms: "true",
        accepted_privacy: "true",
      },
    },
  });

  // An address that is already registered gets the same response as a new
  // one, so the form cannot be used to discover who has an account. Supabase
  // keeps email addresses unique and sends no second account.
  if (error && error.code !== "user_already_exists") {
    const key = authErrorKey(error);
    if (key === "weakPassword") {
      return { status: "error", fieldErrors: { password: "passwordTooShort" }, values, submittedAt: Date.now() };
    }
    return errorState(key, values);
  }

  await rememberPendingEmail(email);
  return go(authRoutes.verifyEmail);
}

// -----------------------------------------------------------------------------
// Log in
// -----------------------------------------------------------------------------
export type LoginField = "email" | "password";

export async function signInAction(_prev: FormState<LoginField>, formData: FormData): Promise<FormState<LoginField>> {
  const raw = formToObject(formData, ["remember"]);
  const values = { email: String(raw.email ?? "") };

  const parsed = loginSchema.safeParse(raw);
  if (!parsed.success) {
    return { status: "error", fieldErrors: toFieldErrors(parsed.error), values, submittedAt: Date.now() };
  }
  if (!isSupabaseConfigured()) return errorState("notConfigured", values);
  if (!(await rateLimit("sign-in", { limit: 10, windowMs: 5 * 60_000 })).ok) return errorState("rateLimited", values);

  const { email, password, remember } = parsed.data;
  const cookieStore = await cookies();
  if (remember) {
    cookieStore.delete(SESSION_MODE_COOKIE);
  } else {
    cookieStore.set(SESSION_MODE_COOKIE, "browser", { httpOnly: true, sameSite: "lax", secure: secureCookies, path: "/" });
  }

  const supabase = await createClient({ sessionOnly: !remember });
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error || !data.user) {
    const key = authErrorKey(error);
    if (key === "emailNotConfirmed") await rememberPendingEmail(email);
    return errorState(key, values);
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("onboarding_completed_at")
    .eq("id", data.user.id)
    .single();

  const fallback = profile ? homeFor(profile) : authRoutes.login;
  const destination = profile?.onboarding_completed_at ? safeNextPath(formData.get("next"), fallback) : fallback;
  return go(destination);
}

// -----------------------------------------------------------------------------
// Log out
// -----------------------------------------------------------------------------
export async function signOutAction() {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    // Revokes this session's refresh token on the server and clears the
    // session cookies through the client's cookie adapter.
    const { error } = await supabase.auth.signOut({ scope: "local" });
    if (error) console.warn("Sign-out could not reach the auth server", { status: error.status });
  }
  const cookieStore = await cookies();
  // Clear the session cookies here as well, so this browser is signed out
  // even if the auth server could not be reached.
  for (const cookie of cookieStore.getAll()) {
    if (/^sb-.+-auth-token(\.\d+)?$/.test(cookie.name)) cookieStore.delete(cookie.name);
  }
  cookieStore.delete(SESSION_MODE_COOKIE);
  cookieStore.delete(PENDING_EMAIL_COOKIE);
  cookieStore.delete(RECOVERY_COOKIE);
  return go("/");
}

// -----------------------------------------------------------------------------
// Resend verification email
// -----------------------------------------------------------------------------
export async function resendVerificationAction(_prev: FormState<"email">, formData: FormData): Promise<FormState<"email">> {
  const raw = formToObject(formData);
  const values = { email: String(raw.email ?? "") };
  const parsed = emailOnlySchema.safeParse(raw);
  if (!parsed.success) {
    return { status: "error", fieldErrors: toFieldErrors(parsed.error), values, submittedAt: Date.now() };
  }
  if (!isSupabaseConfigured()) return errorState("notConfigured", values);
  if (!(await rateLimit("resend-verification", { limit: 3, windowMs: 10 * 60_000 })).ok) {
    return errorState("rateLimited", values);
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.resend({
    type: "signup",
    email: parsed.data.email,
    options: { emailRedirectTo: confirmUrl() },
  });
  if (error && authErrorKey(error) === "rateLimited") return errorState("rateLimited", values);

  // Same answer whether or not the address has an unverified account.
  await rememberPendingEmail(parsed.data.email);
  return { status: "success", values, submittedAt: Date.now() };
}

// -----------------------------------------------------------------------------
// Forgot password
// -----------------------------------------------------------------------------
export async function requestPasswordResetAction(_prev: FormState<"email">, formData: FormData): Promise<FormState<"email">> {
  const raw = formToObject(formData);
  const values = { email: String(raw.email ?? "") };
  const parsed = emailOnlySchema.safeParse(raw);
  if (!parsed.success) {
    return { status: "error", fieldErrors: toFieldErrors(parsed.error), values, submittedAt: Date.now() };
  }
  if (!isSupabaseConfigured()) return errorState("notConfigured", values);
  if (!(await rateLimit("password-reset", { limit: 3, windowMs: 10 * 60_000 })).ok) {
    return errorState("rateLimited", values);
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: confirmUrl(authRoutes.resetPassword),
  });
  if (error && authErrorKey(error) === "rateLimited") return errorState("rateLimited", values);

  // Generic confirmation: never reveal whether an account exists.
  return { status: "success", submittedAt: Date.now() };
}

// -----------------------------------------------------------------------------
// Reset password (after following a recovery link)
// -----------------------------------------------------------------------------
export type ResetField = "password" | "confirmPassword";

export async function resetPasswordAction(_prev: FormState<ResetField>, formData: FormData): Promise<FormState<ResetField>> {
  const parsed = resetPasswordSchema.safeParse(formToObject(formData));
  if (!parsed.success) {
    return { status: "error", fieldErrors: toFieldErrors(parsed.error), submittedAt: Date.now() };
  }
  if (!isSupabaseConfigured()) return errorState("notConfigured");

  // The recovery link signed the user in; without that session there is
  // nothing to reset.
  const user = await requireUser(authRoutes.forgotPassword);
  // Only a session that came from a recovery link may set a password without
  // the current one. Any other signed-in session uses Settings → Security.
  if (!(await hasRecoveryGrant(user.id))) return errorState("recoveryRequired");
  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) {
    const key = authErrorKey(error);
    if (key === "samePassword") return { status: "error", fieldErrors: { password: "passwordSame" }, submittedAt: Date.now() };
    if (key === "weakPassword") return { status: "error", fieldErrors: { password: "passwordTooShort" }, submittedAt: Date.now() };
    return errorState(key);
  }

  // End every session, including the recovery session, then ask the user to
  // sign in with the new password.
  await supabase.auth.signOut({ scope: "global" });
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_MODE_COOKIE);
  cookieStore.delete(RECOVERY_COOKIE);
  return go(`${authRoutes.login}?status=password-updated`);
}

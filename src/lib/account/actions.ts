"use server";

import { createClient as createStatelessClient } from "@supabase/supabase-js";
import { refresh } from "next/cache";
import { cookies } from "next/headers";
import { getLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { checkAvatar } from "@/lib/account/avatar";
import { authErrorKey } from "@/lib/auth/errors";
import { errorState, type FormState } from "@/lib/auth/form-state";
import { rateLimit } from "@/lib/auth/rate-limit";
import { requireAccount, requireUser } from "@/lib/auth/session";
import { POST_MEDIA_BUCKET } from "@/lib/social/queries";
import { createAdminClient } from "@/lib/supabase/admin";
import { avatarUrl, getSupabaseEnv, SESSION_MODE_COOKIE } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { accountRoutes, authConfirmPath, authRoutes, siteConfig } from "@/lib/site";
import { changeEmailSchema, changePasswordSchema, deleteAccountSchema } from "@/lib/validation/auth";
import {
  interestsSchema,
  languageSchema,
  notificationsSchema,
  onboardingProfileSchema,
  personalInfoSchema,
  privacySchema,
  profileSchema,
  usernameSchema,
} from "@/lib/validation/profile";
import { formToObject, toFieldErrors, type FieldErrors } from "@/lib/validation/shared";

const AVATAR_BUCKET = "avatars";

async function go(href: string): Promise<never> {
  return redirect({ href, locale: await getLocale() });
}

const success = <F extends string>(): FormState<F> => ({ status: "success", submittedAt: Date.now() });
const invalid = <F extends string>(fieldErrors: FieldErrors<F>, values?: Partial<Record<F, string>>): FormState<F> => ({
  status: "error",
  fieldErrors,
  values,
  submittedAt: Date.now(),
});

/** Translate database constraint errors on usernames into form errors. */
function usernameDbError(error: { code?: string; message?: string }): FieldErrors<"username"> | null {
  if (error.code === "23505") return { username: "usernameTaken" };
  if (error.code === "23514") {
    if (error.message?.includes("reserved")) return { username: "usernameReserved" };
    if (error.message?.includes("username")) return { username: "usernameFormat" };
  }
  return null;
}

/**
 * Check a password without touching the current session cookie: sign in on a
 * separate, non-persisting client, then immediately revoke that new session.
 */
/**
 * Re-authenticate the signed-in user with their password, using a separate
 * in-memory client so the browser session is untouched. Returns the fresh
 * client (for actions Supabase only allows on a recent sign-in) or null.
 * The caller must sign it out when done.
 */
async function reauthenticate(user: { id: string; email: string }, password: string) {
  const env = getSupabaseEnv();
  if (!env || !user.email) return null;
  const client = createStatelessClient(env.url, env.key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  const { data, error } = await client.auth.signInWithPassword({ email: user.email, password });
  if (error || !data.session) return null;
  if (data.user.id !== user.id) {
    await client.auth.signOut({ scope: "local" });
    return null;
  }
  return client;
}

async function verifyPassword(user: { id: string; email: string }, password: string) {
  const client = await reauthenticate(user, password);
  if (!client) return false;
  await client.auth.signOut({ scope: "local" });
  return true;
}

// -----------------------------------------------------------------------------
// Profile
// -----------------------------------------------------------------------------
export type ProfileField = "username" | "bio" | "country" | "city";

export async function updateProfileAction(_prev: FormState<ProfileField>, formData: FormData): Promise<FormState<ProfileField>> {
  const user = await requireUser(accountRoutes.settingsProfile);
  const raw = formToObject(formData);
  const values = Object.fromEntries(
    (["username", "bio", "country", "city"] as const).map((k) => [k, String(raw[k] ?? "")]),
  ) as Record<ProfileField, string>;

  const parsed = profileSchema.safeParse(raw);
  if (!parsed.success) return invalid(toFieldErrors(parsed.error), values);

  const supabase = await createClient();
  const { username, bio, country, city } = parsed.data;
  const { error } = await supabase
    .from("profiles")
    .update({ username, bio, country, city })
    .eq("id", user.id);

  if (error) {
    const fieldError = usernameDbError(error);
    return fieldError ? invalid(fieldError, values) : errorState("generic", values);
  }
  refresh();
  return success();
}

// -----------------------------------------------------------------------------
// Personal information (settings → Account)
// -----------------------------------------------------------------------------
export type PersonalInfoField = "firstName" | "lastName" | "timezone" | "preferredLanguage";

export async function updatePersonalInfoAction(
  _prev: FormState<PersonalInfoField>,
  formData: FormData,
): Promise<FormState<PersonalInfoField>> {
  const user = await requireUser(accountRoutes.settingsAccount);
  const raw = formToObject(formData);
  const values = Object.fromEntries(
    (["firstName", "lastName", "timezone", "preferredLanguage"] as const).map((k) => [k, String(raw[k] ?? "")]),
  ) as Record<PersonalInfoField, string>;

  const parsed = personalInfoSchema.safeParse(raw);
  if (!parsed.success) return invalid(toFieldErrors(parsed.error), values);

  // Only these columns can be written; RLS limits the update to the user's
  // own row, and the database refuses unknown time zones.
  const supabase = await createClient();
  const { firstName, lastName, timezone, preferredLanguage } = parsed.data;
  const [profile, settings] = await Promise.all([
    supabase.from("profiles").update({ first_name: firstName, last_name: lastName, timezone }).eq("id", user.id),
    supabase.from("user_settings").update({ preferred_language: preferredLanguage }).eq("user_id", user.id),
  ]);
  if (profile.error?.code === "23514" && profile.error.message.includes("zone")) {
    return invalid({ timezone: "timezoneInvalid" }, values);
  }
  if (profile.error || settings.error) return errorState("generic", values);
  refresh();
  return success();
}

// -----------------------------------------------------------------------------
// Email address change (Supabase's verified email-change flow)
// -----------------------------------------------------------------------------
export type ChangeEmailField = "email" | "currentPassword";

export async function changeEmailAction(
  _prev: FormState<ChangeEmailField>,
  formData: FormData,
): Promise<FormState<ChangeEmailField>> {
  const user = await requireUser(accountRoutes.settingsAccount);
  const raw = formToObject(formData);
  const values = { email: String(raw.email ?? "") };
  const parsed = changeEmailSchema.safeParse(raw);
  if (!parsed.success) return invalid(toFieldErrors(parsed.error), values);
  if (parsed.data.email === user.email.toLowerCase()) return errorState("emailUnchanged", values);
  if (!(await rateLimit("change-email", { limit: 3, windowMs: 10 * 60_000 })).ok) return errorState("rateLimited", values);

  // The person at the keyboard must know the password. The change is made on
  // that freshly authenticated session, which Supabase also requires when
  // "Secure email change" is on.
  const fresh = await reauthenticate(user, parsed.data.currentPassword);
  if (!fresh) return errorState("wrongPassword", values);
  const { error } = await fresh.auth.updateUser(
    { email: parsed.data.email },
    { emailRedirectTo: `${siteConfig.url}${authConfirmPath}` },
  );
  await fresh.auth.signOut({ scope: "local" });
  // An address already used by another account is reported like success, so
  // this form cannot be used to find out who has an account.
  if (error && error.code !== "email_exists" && error.code !== "user_already_exists") {
    return errorState(authErrorKey(error), values);
  }
  return { status: "success", values: { email: parsed.data.email }, submittedAt: Date.now() };
}

/** Live username availability check for the profile and onboarding forms. */
export async function checkUsernameAction(value: string) {
  await requireUser();
  const parsed = usernameSchema.safeParse(value);
  if (!parsed.success) return { available: false, reason: toFieldErrors<"form">(parsed.error).form ?? "usernameFormat" };
  if (!(await rateLimit("username-check", { limit: 60, windowMs: 60_000 })).ok) {
    return { available: false, reason: null };
  }
  const supabase = await createClient();
  const { data } = await supabase.rpc("username_available", { p_username: parsed.data });
  return { available: Boolean(data), reason: data ? null : ("usernameTaken" as const) };
}

// -----------------------------------------------------------------------------
// Profile photo
// -----------------------------------------------------------------------------
export type AvatarResult =
  | { status: "success"; avatarUrl: string | null }
  | { status: "error"; reason: "missing" | "tooLarge" | "unsupportedType" | "uploadFailed" | "rateLimited" };

export async function uploadAvatarAction(formData: FormData): Promise<AvatarResult> {
  const account = await requireAccount(accountRoutes.settingsProfile);
  if (!(await rateLimit("avatar-upload", { limit: 10, windowMs: 10 * 60_000 })).ok) {
    return { status: "error", reason: "rateLimited" };
  }

  const file = formData.get("avatar");
  if (!(file instanceof File)) return { status: "error", reason: "missing" };
  const bytes = new Uint8Array(await file.arrayBuffer());
  const check = checkAvatar(file, bytes.subarray(0, 16));
  if (!check.ok) return { status: "error", reason: check.reason };

  const userId = account.user.id;
  const path = `${userId}/${crypto.randomUUID().replaceAll("-", "")}.${check.extension}`;
  const supabase = await createClient();

  const upload = await supabase.storage.from(AVATAR_BUCKET).upload(path, bytes, {
    contentType: check.type,
    cacheControl: "31536000",
    upsert: false,
  });
  if (upload.error) return { status: "error", reason: "uploadFailed" };

  const { error } = await supabase.from("profiles").update({ avatar_path: path }).eq("id", userId);
  if (error) {
    await supabase.storage.from(AVATAR_BUCKET).remove([path]);
    return { status: "error", reason: "uploadFailed" };
  }

  // Remove the replaced photo. New uploads use a new random name, so cached
  // copies of the old URL simply stop resolving.
  const previous = account.profile.avatar_path;
  if (previous && previous !== path) await supabase.storage.from(AVATAR_BUCKET).remove([previous]);

  refresh();
  return { status: "success", avatarUrl: avatarUrl(path) };
}

export async function removeAvatarAction(): Promise<AvatarResult> {
  const account = await requireAccount(accountRoutes.settingsProfile);
  const previous = account.profile.avatar_path;
  const supabase = await createClient();
  const { error } = await supabase.from("profiles").update({ avatar_path: null }).eq("id", account.user.id);
  if (error) return { status: "error", reason: "uploadFailed" };
  if (previous) await supabase.storage.from(AVATAR_BUCKET).remove([previous]);
  refresh();
  return { status: "success", avatarUrl: null };
}

// -----------------------------------------------------------------------------
// Settings
// -----------------------------------------------------------------------------
export async function updatePrivacyAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser(accountRoutes.settingsPrivacy);
  const parsed = privacySchema.safeParse(formToObject(formData, ["showBio", "showCountry", "discoverable"]));
  if (!parsed.success) return invalid(toFieldErrors(parsed.error));
  const { profileVisibility, showBio, showCountry, discoverable } = parsed.data;

  const supabase = await createClient();
  const { error } = await supabase
    .from("user_settings")
    .update({
      profile_visibility: profileVisibility,
      show_bio: showBio,
      show_country: showCountry,
      // Only public profiles can be discoverable.
      discoverable: profileVisibility === "public" && discoverable,
    })
    .eq("user_id", user.id);
  if (error) return errorState("generic");
  refresh();
  return success();
}

export async function updateNotificationsAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser(accountRoutes.settingsNotifications);
  const parsed = notificationsSchema.safeParse(formToObject(formData, ["emailNotifications", "inAppNotifications"]));
  if (!parsed.success) return invalid(toFieldErrors(parsed.error));

  const supabase = await createClient();
  const { error } = await supabase
    .from("user_settings")
    .update({
      email_notifications: parsed.data.emailNotifications,
      in_app_notifications: parsed.data.inAppNotifications,
    })
    .eq("user_id", user.id);
  if (error) return errorState("generic");
  refresh();
  return success();
}

export async function updateLanguageAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser(accountRoutes.settingsLanguage);
  const parsed = languageSchema.safeParse(formData.get("preferredLanguage"));
  if (!parsed.success) return invalid({ preferredLanguage: "languageInvalid" });

  const supabase = await createClient();
  const { error } = await supabase
    .from("user_settings")
    .update({ preferred_language: parsed.data })
    .eq("user_id", user.id);
  if (error) return errorState("generic");
  refresh();
  return success();
}

// -----------------------------------------------------------------------------
// Onboarding
// -----------------------------------------------------------------------------
export type OnboardingField = "firstName" | "lastName" | "username" | "bio";

export async function saveOnboardingProfileAction(
  _prev: FormState<OnboardingField>,
  formData: FormData,
): Promise<FormState<OnboardingField>> {
  const user = await requireUser(accountRoutes.onboarding);
  const raw = formToObject(formData);
  const values = {
    firstName: String(raw.firstName ?? ""),
    lastName: String(raw.lastName ?? ""),
    username: String(raw.username ?? ""),
    bio: String(raw.bio ?? ""),
  };
  const parsed = onboardingProfileSchema.safeParse(raw);
  if (!parsed.success) return invalid(toFieldErrors(parsed.error), values);

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({
      first_name: parsed.data.firstName,
      last_name: parsed.data.lastName,
      username: parsed.data.username,
      bio: parsed.data.bio,
    })
    .eq("id", user.id);
  if (error) {
    const fieldError = usernameDbError(error);
    return fieldError ? invalid(fieldError, values) : errorState("generic", values);
  }
  return success();
}

export async function saveInterestsAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser(accountRoutes.onboarding);
  const parsed = interestsSchema.safeParse({ interests: formData.getAll("interests").map(String) });
  if (!parsed.success) return invalid(toFieldErrors(parsed.error));

  const supabase = await createClient();
  const { error } = await supabase
    .from("user_settings")
    .update({ interests: parsed.data.interests })
    .eq("user_id", user.id);
  if (error) return errorState("generic");
  return success();
}

export async function completeOnboardingAction() {
  const account = await requireAccount(accountRoutes.onboarding);
  // A username is needed for a profile address; send the user back if missing.
  if (!account.profile.username) return go(accountRoutes.onboarding);
  if (!account.profile.onboarding_completed_at) {
    const supabase = await createClient();
    await supabase
      .from("profiles")
      .update({ onboarding_completed_at: new Date().toISOString() })
      .eq("id", account.user.id);
  }
  return go(`${accountRoutes.dashboard}?welcome=1`);
}

// -----------------------------------------------------------------------------
// Security
// -----------------------------------------------------------------------------
export type ChangePasswordField = "currentPassword" | "password" | "confirmPassword";

export async function changePasswordAction(
  _prev: FormState<ChangePasswordField>,
  formData: FormData,
): Promise<FormState<ChangePasswordField>> {
  const user = await requireUser(accountRoutes.settingsSecurity);
  const parsed = changePasswordSchema.safeParse(formToObject(formData));
  if (!parsed.success) return invalid(toFieldErrors(parsed.error));
  if (!(await rateLimit("change-password", { limit: 5, windowMs: 10 * 60_000 })).ok) return errorState("rateLimited");

  const fresh = await reauthenticate(user, parsed.data.currentPassword);
  if (!fresh) return errorState("wrongPassword");

  // Update through the just-authenticated session: with "Secure password
  // change" enabled, Supabase rejects password updates on older sessions.
  const { error } = await fresh.auth.updateUser({ password: parsed.data.password });
  await fresh.auth.signOut({ scope: "local" });
  const supabase = await createClient();
  if (error) {
    const key = authErrorKey(error);
    if (key === "samePassword") return invalid({ password: "passwordSame" });
    if (key === "weakPassword") return invalid({ password: "passwordTooShort" });
    return errorState(key);
  }
  // Keep this device signed in; end every other session.
  await supabase.auth.signOut({ scope: "others" });
  return success();
}

export async function signOutEverywhereAction() {
  await requireUser(accountRoutes.settingsSecurity);
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "global" });
  (await cookies()).delete(SESSION_MODE_COOKIE);
  return go(`${authRoutes.login}?status=signed-out-everywhere`);
}

// -----------------------------------------------------------------------------
// Account deletion
// -----------------------------------------------------------------------------
export type DeleteField = "password" | "confirmation";

export async function deleteAccountAction(_prev: FormState<DeleteField>, formData: FormData): Promise<FormState<DeleteField>> {
  const account = await requireAccount(accountRoutes.settingsAccount);
  const parsed = deleteAccountSchema.safeParse(formToObject(formData));
  if (!parsed.success) return invalid(toFieldErrors(parsed.error));
  if (!(await rateLimit("delete-account", { limit: 5, windowMs: 10 * 60_000 })).ok) return errorState("rateLimited");

  // Re-authenticate: the person at the keyboard must know the password.
  if (!(await verifyPassword(account.user, parsed.data.password))) return errorState("wrongPassword");

  const admin = createAdminClient();
  if (!admin) return errorState("deleteUnavailable");

  // 1. Remove profile photos (all files in the user's own folder).
  const supabase = await createClient();
  const userId = account.user.id;
  const { data: files } = await supabase.storage.from(AVATAR_BUCKET).list(userId, { limit: 100 });
  const paths = (files ?? []).map((f) => `${userId}/${f.name}`);
  if (paths.length) await supabase.storage.from(AVATAR_BUCKET).remove(paths);

  // 1b. Remove community post photos, stored as <user>/<post>/<file>. The
  //     posts themselves are removed with the account by ON DELETE CASCADE.
  const media = admin.storage.from(POST_MEDIA_BUCKET);
  const { data: folders } = await media.list(userId, { limit: 1000 });
  for (const folder of folders ?? []) {
    const { data: postFiles } = await media.list(`${userId}/${folder.name}`, { limit: 100 });
    const postPaths = (postFiles ?? []).map((f) => `${userId}/${folder.name}/${f.name}`);
    if (postPaths.length) await media.remove(postPaths);
  }

  // 2. Delete the auth account. Database rows (profile, settings, roles,
  //    notifications) are removed by ON DELETE CASCADE.
  const { error } = await admin.auth.admin.deleteUser(userId, false);
  if (error) {
    console.error("Account deletion failed", { code: error.code, status: error.status });
    return errorState(authErrorKey(error));
  }

  // 3. Clear this browser's session cookies.
  const cookieStore = await cookies();
  for (const cookie of cookieStore.getAll()) {
    if (cookie.name.startsWith("sb-") || cookie.name === SESSION_MODE_COOKIE) cookieStore.delete(cookie.name);
  }
  return go(`${authRoutes.login}?status=account-deleted`);
}

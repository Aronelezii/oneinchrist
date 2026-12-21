import type { EmailOtpType } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { RECOVERY_COOKIE, recoveryCookieOptions } from "@/lib/auth/recovery";
import { safeNextPath } from "@/lib/auth/redirects";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { accountRoutes, authRoutes } from "@/lib/site";

const otpTypes: readonly EmailOtpType[] = ["signup", "email", "recovery", "email_change", "invite", "magiclink"];

/**
 * Handles links in Supabase emails (verification, password recovery and
 * email change). Supports the recommended token-hash links
 * (`?token_hash=…&type=…`, see supabase/templates) and the default PKCE
 * links (`?code=…`). The token is checked by Supabase on the server; nothing
 * in the URL is trusted as proof of verification.
 */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const tokenHash = params.get("token_hash");
  const rawType = params.get("type");
  const type = otpTypes.find((t) => t === rawType) ?? null;
  const code = params.get("code");
  const next = safeNextPath(params.get("next"), "");
  const isRecovery = type === "recovery" || next === authRoutes.resetPassword;

  let userId: string | null = null;
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    if (tokenHash && type) {
      const { data, error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
      if (!error) userId = data.user?.id ?? null;
    } else if (code) {
      const { data, error } = await supabase.auth.exchangeCodeForSession(code);
      if (!error) userId = data.user?.id ?? null;
    }
  }

  if (!userId) {
    redirect(isRecovery ? `${authRoutes.forgotPassword}?status=expired` : `${authRoutes.verifyEmail}?status=invalid`);
  }
  if (isRecovery) {
    // Allow /reset-password for this user, for a short time, in this browser.
    (await cookies()).set(RECOVERY_COOKIE, userId, recoveryCookieOptions);
    redirect(authRoutes.resetPassword);
  }
  if (type === "email_change") redirect(`${accountRoutes.settingsAccount}?status=email-changed`);
  // The verify page checks the session itself before saying "verified".
  redirect(next || `${authRoutes.verifyEmail}?status=verified`);
}

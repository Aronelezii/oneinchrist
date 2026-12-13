import type { EmailOtpType } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { safeNextPath } from "@/lib/auth/redirects";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { accountRoutes, authRoutes } from "@/lib/site";

const otpTypes: readonly EmailOtpType[] = ["signup", "email", "recovery", "email_change", "invite", "magiclink"];

/**
 * Handles links in Supabase emails (verification, password recovery and
 * email change). Supports the recommended token-hash links
 * (`?token_hash=…&type=…`, see supabase/templates) and the default PKCE
 * links (`?code=…`).
 */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const tokenHash = params.get("token_hash");
  const rawType = params.get("type");
  const type = otpTypes.find((t) => t === rawType) ?? null;
  const code = params.get("code");
  const next = safeNextPath(params.get("next"), "");
  const isRecovery = type === "recovery" || next === authRoutes.resetPassword;

  let failed = !isSupabaseConfigured();
  if (!failed) {
    const supabase = await createClient();
    if (tokenHash && type) {
      const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
      failed = Boolean(error);
    } else if (code) {
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      failed = Boolean(error);
    } else {
      failed = true;
    }
  }

  if (failed) {
    redirect(isRecovery ? `${authRoutes.forgotPassword}?status=expired` : `${authRoutes.verifyEmail}?status=invalid`);
  }
  if (isRecovery) redirect(authRoutes.resetPassword);
  if (type === "email_change") redirect(`${accountRoutes.settingsSecurity}?status=email-changed`);
  redirect(next || `${authRoutes.verifyEmail}?status=verified`);
}

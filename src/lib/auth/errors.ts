import type { AuthError } from "@supabase/supabase-js";
import type { AuthErrorKey } from "./form-state";

/** Map Supabase Auth errors to user-facing message keys. Never echo raw messages. */
export function authErrorKey(
  error: (Pick<AuthError, "code" | "status"> & { name?: string }) | null | undefined,
): AuthErrorKey {
  if (!error) return "generic";
  // supabase-js reports an unreachable server as a retryable fetch error
  // with status 0 (offline, DNS failure, timeout).
  if (error.name === "AuthRetryableFetchError" || error.status === 0) return "network";
  switch (error.code) {
    case "invalid_credentials":
      return "invalidCredentials";
    case "email_not_confirmed":
      return "emailNotConfirmed";
    case "weak_password":
      return "weakPassword";
    case "same_password":
      return "samePassword";
    case "over_request_rate_limit":
    case "over_email_send_rate_limit":
      return "rateLimited";
    case "session_not_found":
    case "session_expired":
    case "refresh_token_not_found":
      return "sessionExpired";
  }
  if (error.status === 429) return "rateLimited";
  return "generic";
}

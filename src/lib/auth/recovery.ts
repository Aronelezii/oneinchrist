import "server-only";
import { cookies } from "next/headers";

/**
 * Marks a session that was opened by a password-recovery link, so that
 * /reset-password only works right after following such a link. Without
 * it, anyone holding an ordinary signed-in session (an unattended device,
 * for example) could set a new password without knowing the current one.
 *
 * The cookie is httpOnly (scripts cannot set or read it), bound to the user
 * it was issued for, and expires after RECOVERY_WINDOW_SECONDS.
 */
export const RECOVERY_COOKIE = "oic_recovery";
export const RECOVERY_WINDOW_SECONDS = 15 * 60;

export const recoveryCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: RECOVERY_WINDOW_SECONDS,
};

/** True if this browser followed a recovery link for `userId` within the window. */
export async function hasRecoveryGrant(userId: string) {
  return (await cookies()).get(RECOVERY_COOKIE)?.value === userId;
}

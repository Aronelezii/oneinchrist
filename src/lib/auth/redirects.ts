import { privateBibleRoutes } from "@/lib/bible/paths";
import { accountRoutes, authRoutes, socialRoutes } from "@/lib/site";

/** Routes (and everything below them) that need a signed-in user. */
export const protectedPrefixes = [
  accountRoutes.dashboard,
  accountRoutes.settings,
  accountRoutes.onboarding,
  socialRoutes.create,
  socialRoutes.bookmarks,
  socialRoutes.following,
  socialRoutes.notifications,
  "/admin",
  ...privateBibleRoutes,
] as const;

/**
 * Routes that need a signed-in user only at exactly this path. `/profile`
 * is your own profile; `/profile/<username>` is public.
 */
export const protectedExactPaths = [accountRoutes.profile] as const;

/** Editing a post: /community/post/<id>/edit */
const editPostPattern = /^\/community\/post\/[^/]+\/edit\/?$/;

/** Routes that only make sense for signed-out visitors. */
export const guestOnlyPaths = [authRoutes.login, authRoutes.register, authRoutes.forgotPassword] as const;

const matches = (pathname: string, prefix: string) =>
  pathname === prefix || pathname.startsWith(`${prefix}/`);

export const isProtectedPath = (pathname: string) =>
  protectedPrefixes.some((p) => matches(pathname, p)) ||
  protectedExactPaths.some((p) => pathname === p || pathname === `${p}/`) ||
  editPostPattern.test(pathname);
export const isGuestOnlyPath = (pathname: string) => guestOnlyPaths.some((p) => matches(pathname, p));

/**
 * Accept only same-site relative paths for post-login redirects, preventing
 * open redirects such as `//evil.test` or `/\evil.test`.
 */
export function safeNextPath(value: unknown, fallback: string = accountRoutes.dashboard): string {
  if (typeof value !== "string" || value.length > 512) return fallback;
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return fallback;
  if (/[\u0000-\u001f]/.test(value)) return fallback;
  try {
    const url = new URL(value, "https://placeholder.invalid");
    if (url.origin !== "https://placeholder.invalid") return fallback;
    if (isGuestOnlyPath(url.pathname)) return fallback;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return fallback;
  }
}

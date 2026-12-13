/**
 * Site-wide configuration. The official domain is intentionally not
 * hard-coded: set NEXT_PUBLIC_SITE_URL in the deployment environment.
 */
export const siteConfig = {
  name: "One in Christ",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(
    /\/$/,
    "",
  ),
  /** Social accounts do not exist yet. Add real URLs here when they do. */
  social: [] as { label: string; href: string }[],
} as const;

/** Public routes, used by navigation, the sitemap and link checks. */
export const routes = {
  home: "/",
  discoverJesus: "/discover-jesus",
  community: "/community",
  bible: "/bible",
  grow: "/grow",
  churches: "/churches",
  about: "/about",
  mission: "/mission",
  statementOfFaith: "/statement-of-faith",
  contact: "/contact",
  privacy: "/privacy",
  terms: "/terms",
} as const;

export type AppRoute = (typeof routes)[keyof typeof routes];

/** Sign-in and sign-up flow. Not listed in the sitemap; marked noindex. */
export const authRoutes = {
  login: "/login",
  register: "/register",
  verifyEmail: "/verify-email",
  forgotPassword: "/forgot-password",
  resetPassword: "/reset-password",
} as const;

/** Signed-in area. Protected by the proxy and by server-side checks. */
export const accountRoutes = {
  onboarding: "/onboarding",
  dashboard: "/dashboard",
  profile: "/profile",
  settings: "/settings",
  settingsProfile: "/settings/profile",
  settingsPrivacy: "/settings/privacy",
  settingsLanguage: "/settings/language",
  settingsNotifications: "/settings/notifications",
  settingsSecurity: "/settings/security",
  settingsAccount: "/settings/account",
} as const;

/** Public member profile URL. */
export const memberProfilePath = (username: string) => `/u/${encodeURIComponent(username)}`;

/** Route handler that verifies links sent by email. Outside the locale segment. */
export const authConfirmPath = "/auth/confirm";

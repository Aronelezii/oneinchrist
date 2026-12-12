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
  about: "/about",
  mission: "/mission",
  statementOfFaith: "/statement-of-faith",
  contact: "/contact",
  join: "/join",
  privacy: "/privacy",
  terms: "/terms",
} as const;

export type AppRoute = (typeof routes)[keyof typeof routes];

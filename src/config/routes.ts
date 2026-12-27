/** Every address in the app. Components link through this file only. */
export const routes = {
  public: {
    home: "/",
    about: "/about",
    mission: "/mission",
    explore: "/explore",
    // Below /explore because /community, /bible and the rest belong to the member platform.
    community: "/explore/community",
    bible: "/explore/bible",
    media: "/explore/media",
    missions: "/explore/missions",
    churches: "/explore/churches",
    contact: "/contact",
    privacy: "/privacy",
    terms: "/terms",
    designSystem: "/design-system",
  },
  auth: {
    welcome: "/welcome",
  },
  platform: {
    home: "/home",
    community: "/community",
    bible: "/bible",
    grow: "/grow",
    media: "/media",
    missions: "/missions",
    churches: "/churches",
    messages: "/messages",
    profile: "/profile",
  },
  admin: {
    overview: "/admin",
    people: "/admin/people",
    organizations: "/admin/organizations",
    moderation: "/admin/moderation",
    settings: "/admin/settings",
  },
} as const;

/** Website pages that search engines should find, used by the sitemap. */
export const indexedRoutes = Object.values(routes.public).filter((href) => href !== routes.public.designSystem);

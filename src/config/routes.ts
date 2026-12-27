/** Every address in the app. Components link through this file only. */
export const routes = {
  public: {
    home: "/",
    vision: "/#vision",
    divisions: "/#divisions",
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

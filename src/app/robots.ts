import type { MetadataRoute } from "next";
import { privateBibleRoutes } from "@/lib/bible/paths";
import { accountRoutes, authConfirmPath, siteConfig, socialRoutes } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Signed-in pages are never useful in search results.
      disallow: [
        accountRoutes.dashboard,
        // "$" hides the private /profile page but keeps /profile/<username> crawlable.
        `${accountRoutes.profile}$`,
        accountRoutes.settings,
        accountRoutes.onboarding,
        authConfirmPath,
        socialRoutes.create,
        socialRoutes.bookmarks,
        socialRoutes.following,
        socialRoutes.notifications,
        "/admin",
        "/community/post/*/edit",
        ...privateBibleRoutes,
      ],
    },
    sitemap: `${siteConfig.url}/sitemap.xml`,
    host: siteConfig.url,
  };
}

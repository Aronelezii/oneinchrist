import type { MetadataRoute } from "next";
import { accountRoutes, authConfirmPath, siteConfig } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Signed-in pages are never useful in search results.
      disallow: [
        accountRoutes.dashboard,
        accountRoutes.profile,
        accountRoutes.settings,
        accountRoutes.onboarding,
        authConfirmPath,
      ],
    },
    sitemap: `${siteConfig.url}/sitemap.xml`,
    host: siteConfig.url,
  };
}

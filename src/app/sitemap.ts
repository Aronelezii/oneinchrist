import type { MetadataRoute } from "next";
import { indexedRoutes } from "@/config/routes";
import { siteConfig } from "@/config/site";
import { getPathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

export default function sitemap(): MetadataRoute.Sitemap {
  return routing.locales.flatMap((locale) =>
    indexedRoutes.map((href) => ({ url: new URL(getPathname({ locale, href }), siteConfig.url).href })),
  );
}

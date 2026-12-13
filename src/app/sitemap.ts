import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { absoluteUrl } from "@/lib/metadata";
import { routes, socialRoutes } from "@/lib/site";

const priorities: Partial<Record<string, number>> = {
  [routes.home]: 1,
  [routes.discoverJesus]: 0.9,
  [routes.community]: 0.7,
  [routes.bible]: 0.7,
  [routes.grow]: 0.7,
  [routes.churches]: 0.7,
  [routes.about]: 0.7,
  [routes.mission]: 0.7,
  [routes.statementOfFaith]: 0.6,
};

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [...Object.values(routes), socialRoutes.explore, socialRoutes.guidelines];
  return pages.flatMap((href) =>
    routing.locales.map((locale) => ({
      url: absoluteUrl(locale, href),
      changeFrequency: "monthly" as const,
      priority: priorities[href] ?? 0.4,
      alternates: {
        languages: Object.fromEntries(routing.locales.map((l) => [l, absoluteUrl(l, href)])),
      },
    })),
  );
}

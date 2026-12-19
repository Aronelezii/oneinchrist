import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { books } from "@/lib/bible/books";
import { publicBibleRoutes } from "@/lib/bible/paths";
import { passagePath } from "@/lib/bible/reference";
import { activeTranslations } from "@/lib/bible/translations";
import { authorPath, categoryPath, contentPath, contentRoutes } from "@/lib/content/paths";
import { getAuthors, getCategories, getLatest } from "@/lib/content/repository";
import { absoluteUrl } from "@/lib/metadata";
import { planCategoryPath, planPath, planRoutes } from "@/lib/plans/paths";
import { getPlanCategories, getPlans } from "@/lib/plans/repository";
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

/** Reviewed content only: samples are kept out of search engines. */
async function publishedContent() {
  const [devotionals, articles, authors] = await Promise.all([getLatest("devotional"), getLatest("article"), getAuthors()]);
  const items = [...devotionals, ...articles].filter((i) => i.status === "published");
  const categories = await Promise.all(
    (["devotional", "article"] as const).map(async (kind) =>
      (await getCategories(kind))
        .filter((c) => items.some((i) => i.kind === kind && (i.categories as string[]).includes(c.slug)))
        .map((c) => categoryPath(kind, c.slug)),
    ),
  );
  return [
    ...items.map(contentPath),
    ...categories.flat(),
    ...authors.filter((a) => a.status === "published").map((a) => authorPath(a.slug)),
  ];
}

/** Reviewed reading plans, and the categories that have one. */
async function publishedPlans() {
  const [plans, categories] = await Promise.all([getPlans(), getPlanCategories()]);
  const published = plans.filter((p) => p.status === "published");
  return [
    ...published.map((p) => planPath(p.slug)),
    ...categories.filter((c) => published.some((p) => p.categories.includes(c.slug))).map((c) => planCategoryPath(c.slug)),
  ];
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const passages = activeTranslations.flatMap(({ id }) =>
    books.flatMap((book) => [
      passagePath(id, book.id),
      ...Array.from({ length: book.chapters }, (_, i) => passagePath(id, book.id, i + 1)),
    ]),
  );
  const pages = [
    ...Object.values(routes),
    socialRoutes.explore,
    socialRoutes.guidelines,
    ...publicBibleRoutes,
    contentRoutes.devotionals,
    contentRoutes.articles,
    ...(await publishedContent()),
    planRoutes.home,
    ...(await publishedPlans()),
    ...passages,
  ];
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

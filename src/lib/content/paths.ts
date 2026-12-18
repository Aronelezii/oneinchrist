import type { ContentKind } from "./types";

/** Addresses of the devotionals and articles platform. */
export const contentRoutes = {
  devotionals: "/devotionals",
  articles: "/articles",
  search: "/search",
} as const;

export const kindRoute = (kind: ContentKind) =>
  kind === "devotional" ? contentRoutes.devotionals : contentRoutes.articles;

export const contentPath = (item: { kind: ContentKind; slug: string }) => `${kindRoute(item.kind)}/${item.slug}`;
export const categoryPath = (kind: ContentKind, slug: string) => `${kindRoute(kind)}/category/${slug}`;
export const authorPath = (slug: string) => `/authors/${slug}`;

import { articles } from "@/content/articles";
import { authors } from "@/content/authors";
import { articleCategories, devotionalCategories } from "@/content/categories";
import { devotionals } from "@/content/devotionals";
import { matches, normalizeText, parseSearch } from "@/lib/bible/search-text";
import { proseOf } from "./scripture";
import type { Article, Author, Category, ContentItem, ContentKind, Devotional } from "./types";

/**
 * The only place that knows where content comes from. Pages and components
 * call these functions and never import from src/content, so moving content
 * to Supabase means rewriting this file: make each function query a table
 * (with Row Level Security allowing only published rows) and keep its result.
 * They are asynchronous for that reason.
 */
type ItemOf<K extends ContentKind> = K extends "devotional" ? Devotional : Article;

const newestFirst = <T extends ContentItem>(items: readonly T[]) =>
  [...items].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt) || a.slug.localeCompare(b.slug));

const library: { devotional: Devotional[]; article: Article[] } = {
  devotional: newestFirst(devotionals),
  article: newestFirst(articles),
};
const itemsOf = <K extends ContentKind>(kind: K) => library[kind] as unknown as ItemOf<K>[];
const everything: ContentItem[] = newestFirst<ContentItem>([...devotionals, ...articles]);

/** Newest first. */
export const getLatest = async <K extends ContentKind>(kind: K, limit?: number): Promise<ItemOf<K>[]> =>
  itemsOf(kind).slice(0, limit);

export const getItem = async <K extends ContentKind>(kind: K, slug: string): Promise<ItemOf<K> | null> =>
  itemsOf(kind).find((item) => item.slug === slug) ?? null;

export async function getFeatured<K extends ContentKind>(kind: K, limit = 1): Promise<ItemOf<K>[]> {
  const items = itemsOf(kind);
  return [...items.filter((i) => i.featured), ...items.filter((i) => !i.featured)].slice(0, limit);
}

/** The editors' choice. There are no reading figures yet, and the page says so. */
export const getPopular = async <K extends ContentKind>(kind: K, limit: number): Promise<ItemOf<K>[]> =>
  itemsOf(kind)
    .filter((i) => i.popularRank !== undefined)
    .sort((a, b) => a.popularRank! - b.popularRank!)
    .slice(0, limit);

/** The devotional for a date (YYYY-MM-DD): the one published that day, or else one in turn. */
export async function getDevotionalFor(date: string): Promise<Devotional | null> {
  const items = library.devotional;
  const day = Math.floor(Date.parse(`${date}T00:00:00Z`) / 86_400_000);
  if (items.length === 0 || !Number.isFinite(day)) return null;
  return items.find((i) => i.publishedAt === date) ?? items[((day % items.length) + items.length) % items.length];
}

/** Pieces that share the most categories, then the same author, then the newest. */
export async function getRelated(item: ContentItem, kind: ContentKind, limit: number): Promise<ContentItem[]> {
  const score = (other: ContentItem) =>
    2 * other.categories.filter((c) => item.categories.includes(c)).length + (other.author === item.author ? 1 : 0);
  return (itemsOf(kind) as ContentItem[])
    .filter((other) => other.kind !== item.kind || other.slug !== item.slug)
    .map((other) => ({ other, score: score(other) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ other }) => other);
}

export type CategoryCount = Category & { count: number };

const categoriesOf = (kind: ContentKind) => (kind === "devotional" ? devotionalCategories : articleCategories);

export const getCategories = async (kind: ContentKind): Promise<CategoryCount[]> =>
  categoriesOf(kind).map((c) => ({
    ...c,
    count: itemsOf(kind).filter((i) => (i.categories as string[]).includes(c.slug)).length,
  }));

export const getCategory = async (kind: ContentKind, slug: string): Promise<Category | null> =>
  categoriesOf(kind).find((c) => c.slug === slug) ?? null;

export const getAuthors = async (): Promise<Author[]> => [...authors];
export const getAuthor = async (slug: string): Promise<Author | null> => authors.find((a) => a.slug === slug) ?? null;
export const getByAuthor = async <K extends ContentKind>(kind: K, author: string): Promise<ItemOf<K>[]> =>
  itemsOf(kind).filter((i) => i.author === author);

export const browsePageSize = 6;

export type ContentPage = { items: ContentItem[]; total: number; page: number; pages: number };

const categoryNames = (item: ContentItem) =>
  categoriesOf(item.kind)
    .filter((c) => (item.categories as string[]).includes(c.slug))
    .map((c) => c.name);

const searchIndex = new Map(
  everything.map((item) => {
    const headings = item.kind === "article" ? item.sections.map((s) => s.heading) : [];
    const author = authors.find((a) => a.slug === item.author)?.name ?? "";
    const title = [item.title, item.subtitle];
    const body = proseOf(item).map((text) => text.replace(/\[\[[^\]]+\]\]/g, " "));
    return [
      item,
      {
        title: normalizeText(title.join(" ")),
        all: normalizeText([...title, item.description, author, ...categoryNames(item), ...headings, ...body].join(" ")),
      },
    ];
  }),
);

/**
 * Content matching all the given filters, newest first; with a search, pieces
 * whose title matches come first. Every word of the search must be found.
 */
export async function browseContent({
  kind,
  category,
  q,
  page = 1,
  pageSize = browsePageSize,
}: {
  kind?: ContentKind;
  category?: string;
  q?: string;
  page?: number;
  pageSize?: number;
}): Promise<ContentPage> {
  const { text, query } = parseSearch(q);
  let found = everything.filter(
    (i) => (!kind || i.kind === kind) && (!category || (i.categories as string[]).includes(category)),
  );
  if (text) {
    found = query ? found.filter((i) => matches(searchIndex.get(i)!.all, query)) : [];
    if (query) {
      const inTitle = (i: ContentItem) => (matches(searchIndex.get(i)!.title, query) ? 0 : 1);
      found.sort((a, b) => inTitle(a) - inTitle(b));
    }
  }
  const pages = Math.max(1, Math.ceil(found.length / pageSize));
  const current = Math.min(Math.max(1, page), pages);
  return { items: found.slice((current - 1) * pageSize, current * pageSize), total: found.length, page: current, pages };
}

/** Authors whose name or interests match a search. */
export async function searchAuthors(q: string): Promise<Author[]> {
  const { query } = parseSearch(q);
  return query ? authors.filter((a) => matches(normalizeText([a.name, ...a.interests].join(" ")), query)) : [];
}

/**
 * For the proxy, with the locale already removed from the path: whether it
 * points to a piece, category or author that does not exist. Pages cannot
 * answer with a real 404 themselves, because their shell is sent first.
 */
export function isMissingContent(path: string): boolean {
  const [section, second, third, ...rest] = path.replace(/^\/|\/+$/g, "").split("/");
  if (second === undefined) return false;
  if (section === "authors") return third !== undefined || !authors.some((a) => a.slug === second);
  const kind = section === "devotionals" ? "devotional" : section === "articles" ? "article" : null;
  if (!kind) return false;
  if (second === "category") return rest.length > 0 || !categoriesOf(kind).some((c) => c.slug === third);
  return third !== undefined || !(itemsOf(kind) as ContentItem[]).some((i) => i.slug === second);
}

import { readingPlans } from "@/content/plans";
import { planCategories } from "@/content/plans/categories";
import { getBook } from "@/lib/bible/books";
import { matches, normalizeText, parseSearch } from "@/lib/bible/search-text";
import { booksCovered } from "./passages";
import { planRoutes } from "./paths";
import type { PlanCategory, ReadingPlan } from "./types";

/**
 * The only place that knows where reading plans come from, like
 * lib/content/repository.ts for devotionals and articles. Moving plans to
 * Supabase means rewriting these functions as queries with the same results.
 */
const newestFirst = [...readingPlans].sort(
  (a, b) => b.addedOn.localeCompare(a.addedOn) || a.slug.localeCompare(b.slug),
);

export const getPlans = async (limit?: number): Promise<ReadingPlan[]> => newestFirst.slice(0, limit);

export const getPlan = async (slug: string): Promise<ReadingPlan | null> =>
  readingPlans.find((p) => p.slug === slug) ?? null;

export const getFeaturedPlans = async (limit: number): Promise<ReadingPlan[]> =>
  newestFirst.filter((p) => p.featured).slice(0, limit);

/** The editors' choice. There are no reading figures yet, and the page says so. */
export const getPopularPlans = async (limit: number): Promise<ReadingPlan[]> =>
  readingPlans
    .filter((p) => p.popularRank !== undefined)
    .sort((a, b) => a.popularRank! - b.popularRank!)
    .slice(0, limit);

/** Plans that have this as their main category first, then the shortest. */
export const getPlansIn = async (category: string, limit?: number): Promise<ReadingPlan[]> =>
  readingPlans
    .filter((p) => p.categories.includes(category))
    .sort(
      (a, b) =>
        Number(b.categories[0] === category) - Number(a.categories[0] === category) || a.days.length - b.days.length,
    )
    .slice(0, limit);

export const getTopicalPlans = async (limit: number): Promise<ReadingPlan[]> =>
  newestFirst.filter((p) => p.experience === "thematic").slice(0, limit);

/** Easy plans of three weeks or less, the shortest first. */
export const getShortPlans = async (limit: number): Promise<ReadingPlan[]> =>
  readingPlans
    .filter((p) => p.days.length <= 21 && p.difficulty === "easy")
    .sort((a, b) => a.days.length - b.days.length)
    .slice(0, limit);

/** What to read next: plans that share the most with this one. */
export async function getRecommendedPlans(plan: ReadingPlan, limit: number): Promise<ReadingPlan[]> {
  const score = (other: ReadingPlan) =>
    2 * other.categories.filter((c) => plan.categories.includes(c)).length +
    Number(other.experience === plan.experience);
  return newestFirst
    .filter((p) => p.slug !== plan.slug)
    .map((other) => ({ other, score: score(other) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ other }) => other);
}

export type PlanCategoryCount = PlanCategory & { count: number };

export const getPlanCategories = async (): Promise<PlanCategoryCount[]> =>
  planCategories.map((c) => ({ ...c, count: readingPlans.filter((p) => p.categories.includes(c.slug)).length }));

export const getPlanCategory = async (slug: string): Promise<PlanCategory | null> =>
  planCategories.find((c) => c.slug === slug) ?? null;

const searchIndex = new Map(
  readingPlans.map((plan) => {
    const words = [
      plan.title,
      plan.summary,
      ...plan.description,
      ...plan.audience,
      ...plan.learn,
      ...planCategories.filter((c) => plan.categories.includes(c.slug)).map((c) => c.name),
      ...booksCovered(plan).map((id) => getBook(id).name),
      ...plan.days.map((d) => d.title ?? ""),
    ];
    return [plan.slug, { title: normalizeText(plan.title), all: normalizeText(words.join(" ")) }];
  }),
);

export const planPageSize = 9;

/** Plans matching all the filters. Every word of the search must be found; title matches come first. */
export async function browsePlans({ q, category, page = 1 }: { q?: unknown; category?: string; page?: number }) {
  const { text, query } = parseSearch(q);
  let found = category ? await getPlansIn(category) : newestFirst;
  if (text) {
    const inTitle = (p: ReadingPlan) => (query && matches(searchIndex.get(p.slug)!.title, query) ? 0 : 1);
    found = found
      .filter((p) => query !== null && matches(searchIndex.get(p.slug)!.all, query))
      .sort((a, b) => inTitle(a) - inTitle(b));
  }
  const pages = Math.max(1, Math.ceil(found.length / planPageSize));
  const current = Math.min(Math.max(1, page), pages);
  const items = found.slice((current - 1) * planPageSize, current * planPageSize);
  return { items, total: found.length, page: current, pages, q: text };
}

/** A day number from the address: digits only, and only if the plan has that day. */
export function parseDay(plan: ReadingPlan, value: string): number | null {
  return /^[1-9]\d{0,2}$/.test(value) && Number(value) <= plan.days.length ? Number(value) : null;
}

/** For the proxy, like isMissingContent: whether a plan, day or category does not exist. */
export function isMissingPlan(path: string): boolean {
  const clean = path.replace(/\/+$/, "");
  if (!clean.startsWith(`${planRoutes.home}/`) || clean === planRoutes.dashboard) return false;
  const [slug, section, day, ...rest] = clean.slice(planRoutes.home.length + 1).split("/");
  if (slug === "category") return day !== undefined || !planCategories.some((c) => c.slug === section);
  const plan = readingPlans.find((p) => p.slug === slug);
  if (!plan) return true;
  if (section === undefined) return false;
  return section !== "day" || rest.length > 0 || parseDay(plan, day ?? "") === null;
}

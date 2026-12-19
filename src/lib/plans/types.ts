import type { BookId } from "@/lib/bible/books";
import type { Category, ContentImage, ContentStatus } from "@/lib/content/types";

/**
 * Models of the Bible reading plans. Like the devotionals and articles, they
 * hold plain data only, so plans can later be loaded from database tables
 * (see repository.ts). What a reader does with a plan is in progress.ts.
 */

/** Whole chapters ("Matthew 1–2"), or verses within one chapter ("Luke 1:26–38"). */
export type PlanPassage = {
  book: BookId;
  chapter: number;
  /** Last chapter, when there is more than one. Never set together with verses. */
  endChapter: number | null;
  /** Null for whole chapters. */
  verse: number | null;
  endVerse: number | null;
};

export type ReadingDay = {
  /** 1 for the first day. */
  day: number;
  /** Null when the passages speak for themselves, as in a plan through whole books. */
  title: string | null;
  passages: PlanPassage[];
  /** Questions about this day's passages, shown before the plan's general ones. */
  questions: string[];
};

/** How a plan leads through the Bible. */
export type PlanExperience = "sequential" | "chronological" | "thematic" | "gospel" | "book" | "family" | "short";

export type PlanDifficulty = "easy" | "moderate" | "challenging";

export type PlanCategory = Category;

export type ReadingPlan = {
  slug: string;
  title: string;
  /** One or two sentences for cards and search engines. */
  summary: string;
  description: string[];
  cover: ContentImage;
  experience: PlanExperience;
  difficulty: PlanDifficulty;
  /** Category slugs; the first is the main one. */
  categories: [string, ...string[]];
  /** Who the plan is for. */
  audience: string[];
  /** What the reader will learn. */
  learn: string[];
  /** What the reader will have done by the end. */
  objectives: string[];
  /** How to go about each day's reading. */
  instructions: string;
  /** General questions, used in turn. */
  questions: string[];
  /** The schedule; its length is the plan's duration. */
  days: ReadingDay[];
  /** YYYY-MM-DD. */
  addedOn: string;
  /** BCP 47 language of the text. */
  language: string;
  /** "demo" until an editor has checked the schedule and the text. */
  status: ContentStatus;
  featured?: boolean;
  /** Editors' order in the "popular" list, until there are reading figures. Lower comes first. */
  popularRank?: number;
};

/** The little that components in the browser need to know about a plan. */
export type PlanSummary = { slug: string; title: string; days: number };

export const summaryOf = (plan: ReadingPlan): PlanSummary => ({
  slug: plan.slug,
  title: plan.title,
  days: plan.days.length,
});

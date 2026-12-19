import { books, verseCount, type BookId } from "@/lib/bible/books";
import { passages } from "./passages";
import type { PlanPassage, ReadingDay } from "./types";

export type ScheduleRow = readonly [title: string, passages: string, ...questions: string[]];

/** A schedule written by hand: a title, the passages and any questions for each day. */
export const schedule = (rows: readonly ScheduleRow[]): ReadingDay[] =>
  rows.map(([title, codes, ...questions], i) => ({ day: i + 1, title, passages: passages(codes), questions }));

/** Joins chapters that follow each other in a book into one passage. */
function group(chapters: readonly { book: BookId; chapter: number }[]): PlanPassage[] {
  const out: PlanPassage[] = [];
  for (const { book, chapter } of chapters) {
    const last = out.at(-1);
    if (last?.book === book) last.endChapter = chapter;
    else out.push({ book, chapter, endChapter: null, verse: null, endVerse: null });
  }
  return out;
}

/**
 * Shares whole chapters out over a number of days, in Bible order, so that
 * the days are about equally long. Length is counted in verses, because
 * chapters differ too much (Psalm 117 has 2 verses, Psalm 119 has 176).
 */
export function spread(bookIds: readonly BookId[], days: number): ReadingDay[] {
  const chapters = books
    .filter((b) => bookIds.includes(b.id))
    .flatMap((b) =>
      Array.from({ length: b.chapters }, (_, i) => ({ book: b.id, chapter: i + 1, verses: verseCount(b.id, i + 1) })),
    );
  if (!Number.isInteger(days) || days < 1 || days > chapters.length) {
    throw new Error(`Cannot spread ${chapters.length} chapters over ${days} days`);
  }
  const result: ReadingDay[] = [];
  let at = 0;
  let left = chapters.reduce((n, c) => n + c.verses, 0);
  for (let day = 1; day <= days; day++) {
    const daysAfter = days - day;
    // Shared out again each day, so one long chapter does not upset the rest.
    const target = left / (daysAfter + 1);
    const first = at;
    let sum = chapters[at++].verses;
    while (chapters.length - at > daysAfter) {
      const next = chapters[at].verses;
      if (daysAfter > 0 && Math.abs(sum + next - target) > Math.abs(sum - target)) break;
      sum += next;
      at++;
    }
    left -= sum;
    result.push({ day, title: null, passages: group(chapters.slice(first, at)), questions: [] });
  }
  return result;
}

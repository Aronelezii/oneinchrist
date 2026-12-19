import { books, getBook, isBookId, verseCount, type BookId } from "@/lib/bible/books";
import { bookLabel, referenceLabel, type BookTranslator } from "@/lib/bible/labels";
import type { PlanPassage, ReadingDay, ReadingPlan } from "./types";

const passagePattern = /^([A-Z0-9]{3})\.([1-9]\d{0,2})(?:-([1-9]\d{0,2})|\.([1-9]\d{0,2})(?:-([1-9]\d{0,2}))?)?$/;

/** Reads "MAT.1-2" and "MAT.5" (chapters) or "LUK.1.26-38" (verses); null if there is no such passage. */
export function parsePassage(code: string): PlanPassage | null {
  const match = code.match(passagePattern);
  const book = match?.[1];
  if (!match || !isBookId(book)) return null;
  const number = (value: string | undefined) => (value === undefined ? null : Number(value));
  const chapter = Number(match[2]);
  const [endChapter, verse, endVerse] = [number(match[3]), number(match[4]), number(match[5])];
  if (chapter > getBook(book).chapters) return null;
  if (endChapter !== null && (endChapter <= chapter || endChapter > getBook(book).chapters)) return null;
  if (verse !== null && verse > verseCount(book, chapter)) return null;
  if (endVerse !== null && (verse === null || endVerse <= verse || endVerse > verseCount(book, chapter))) return null;
  return { book, chapter, endChapter, verse, endVerse };
}

/** For content files: "LUK.2 MAT.1.18-25". A mistyped reference stops the build. */
export const passages = (codes: string): PlanPassage[] =>
  codes.split(" ").map((code) => {
    const passage = parsePassage(code);
    if (!passage) throw new Error(`Unknown Scripture reference in a reading plan: ${code}`);
    return passage;
  });

export const passageCode = ({ book, chapter, endChapter, verse, endVerse }: PlanPassage) =>
  `${book}.${chapter}${endChapter ? `-${endChapter}` : ""}${verse ? `.${verse}` : ""}${endVerse ? `-${endVerse}` : ""}`;

export function passageLabel(t: BookTranslator, { book, chapter, endChapter, verse, endVerse }: PlanPassage) {
  if (endChapter) return `${bookLabel(t, book)} ${chapter}–${endChapter}`;
  // "Jude", not "Jude 1".
  if (!verse && getBook(book).chapters === 1) return bookLabel(t, book);
  return referenceLabel(t, book, chapter, verse, endVerse);
}

/** "Matthew 28, Mark 1–2" */
export const dayLabel = (t: BookTranslator, day: ReadingDay) => day.passages.map((p) => passageLabel(t, p)).join(", ");

export const chaptersOf = ({ chapter, endChapter }: PlanPassage) =>
  Array.from({ length: (endChapter ?? chapter) - chapter + 1 }, (_, i) => chapter + i);

export const versesIn = (passage: PlanPassage) =>
  passage.verse
    ? (passage.endVerse ?? passage.verse) - passage.verse + 1
    : chaptersOf(passage).reduce((n, chapter) => n + verseCount(passage.book, chapter), 0);

/** Verses average about 25 words, read at 200 words a minute. */
const versesPerMinute = 8;

export const dayMinutes = (day: ReadingDay) =>
  Math.max(1, Math.round(day.passages.reduce((n, p) => n + versesIn(p), 0) / versesPerMinute));

export const averageMinutes = (plan: ReadingPlan) =>
  Math.max(1, Math.round(plan.days.reduce((n, day) => n + dayMinutes(day), 0) / plan.days.length));

/** The books a plan reads from, in Bible order. */
export function booksCovered(plan: ReadingPlan): BookId[] {
  const found = new Set(plan.days.flatMap((day) => day.passages.map((p) => p.book)));
  return books.filter((b) => found.has(b.id)).map((b) => b.id);
}

export type Coverage =
  /** Every chapter of the Bible, or of one testament and nothing else. */
  | { kind: "bible" | "old" | "new" }
  | { kind: "books"; books: BookId[] }
  | { kind: "count"; count: number };

/** Worked out from the schedule, so a card never promises more than the plan reads. */
export function coverageOf(plan: ReadingPlan): Coverage {
  const whole = new Set(
    plan.days.flatMap((day) =>
      day.passages.filter((p) => !p.verse).flatMap((p) => chaptersOf(p).map((chapter) => `${p.book}.${chapter}`)),
    ),
  );
  const complete = (testament: "old" | "new") =>
    books
      .filter((b) => b.testament === testament)
      .every((b) => Array.from({ length: b.chapters }, (_, i) => whole.has(`${b.id}.${i + 1}`)).every(Boolean));
  const covered = booksCovered(plan);
  const old = covered.filter((id) => getBook(id).testament === "old").length;
  const [allOld, allNew] = [complete("old"), complete("new")];
  if (allOld && allNew) return { kind: "bible" };
  if (allOld && old === covered.length) return { kind: "old" };
  if (allNew && old === 0) return { kind: "new" };
  return covered.length <= 3 ? { kind: "books", books: covered } : { kind: "count", count: covered.length };
}

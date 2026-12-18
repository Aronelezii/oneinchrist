import type { BookId } from "./books";

/**
 * Translations do not all number verses alike. Everything members save uses
 * one reference numbering (canon.ts); these tables say where a translation
 * departs from it, so a highlight stays on the same words in every
 * translation.
 */
export type Versification = "standard" | "web";
export type VersePosition = { chapter: number; verse: number };

type Difference = {
  book: BookId;
  /** First verse in the translation. */
  local: VersePosition;
  /** The same verse in the reference numbering. */
  reference: VersePosition;
  length: number;
};

const differences: Record<Versification, readonly Difference[]> = {
  standard: [],
  // The World English Bible prints the closing doxology of Romans after
  // 14:23 instead of after 16:24.
  web: [{ book: "ROM", local: { chapter: 14, verse: 24 }, reference: { chapter: 16, verse: 25 }, length: 3 }],
};

function convert(
  versification: Versification,
  book: BookId,
  position: VersePosition,
  from: "local" | "reference",
  to: "local" | "reference",
): VersePosition {
  for (const d of differences[versification]) {
    const offset = position.verse - d[from].verse;
    if (d.book === book && d[from].chapter === position.chapter && offset >= 0 && offset < d.length) {
      return { chapter: d[to].chapter, verse: d[to].verse + offset };
    }
  }
  return { chapter: position.chapter, verse: position.verse };
}

export const toReference = (v: Versification, book: BookId, position: VersePosition) =>
  convert(v, book, position, "local", "reference");

export const fromReference = (v: Versification, book: BookId, position: VersePosition) =>
  convert(v, book, position, "reference", "local");

/** Reference chapters that hold verses shown in a translation's chapter. */
export function referenceChapters(v: Versification, book: BookId, chapter: number) {
  const extra = differences[v]
    .filter((d) => d.book === book && d.local.chapter === chapter)
    .map((d) => d.reference.chapter);
  return [...new Set([chapter, ...extra])];
}

/** Whether some translation has this verse beyond the reference numbering. */
export const isLocalOnlyVerse = (book: BookId, { chapter, verse }: VersePosition) =>
  Object.values(differences).some((list) =>
    list.some(
      (d) =>
        d.book === book &&
        d.local.chapter === chapter &&
        verse >= d.local.verse &&
        verse < d.local.verse + d.length,
    ),
  );

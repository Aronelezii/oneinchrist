import { canon } from "./canon";

export type BookId = (typeof canon)[number][0];
export type Testament = "old" | "new";

export type BibleBook = {
  id: BookId;
  /** English name. Interface text uses the BibleBooks messages instead. */
  name: string;
  abbreviation: string;
  slug: string;
  testament: Testament;
  order: number;
  chapters: number;
};

const OLD_TESTAMENT_BOOKS = 39;

export const books: readonly BibleBook[] = canon.map(([id, name, abbreviation, slug, verses], i) => ({
  id,
  name,
  abbreviation,
  slug,
  testament: i < OLD_TESTAMENT_BOOKS ? "old" : "new",
  order: i + 1,
  chapters: verses.length,
}));

const byId = new Map<string, BibleBook>(books.map((b) => [b.id, b]));
const bySlug = new Map<string, BibleBook>(books.map((b) => [b.slug, b]));
const verseCounts = new Map<string, readonly number[]>(canon.map((row) => [row[0], row[4]]));

export const bookIds = books.map((b) => b.id) as [BookId, ...BookId[]];

export const isBookId = (value: unknown): value is BookId => typeof value === "string" && byId.has(value);
export const getBook = (id: BookId) => byId.get(id)!;
export const getBookBySlug = (slug: string) => bySlug.get(slug) ?? null;
export const booksIn = (testament: Testament) => books.filter((b) => b.testament === testament);

/** Verses in a chapter (reference numbering), or 0 if it does not exist. */
export const verseCount = (book: BookId, chapter: number) => verseCounts.get(book)?.[chapter - 1] ?? 0;

/** Read a chapter number from a URL: digits only, and only if it exists. */
export function parseChapter(book: BibleBook, value: string) {
  if (!/^[1-9]\d{0,2}$/.test(value)) return null;
  const chapter = Number(value);
  return chapter <= book.chapters ? chapter : null;
}

export type ChapterRef = { book: BibleBook; chapter: number };

/** The chapter before or after, across book boundaries. */
export function adjacentChapter(book: BibleBook, chapter: number, step: 1 | -1): ChapterRef | null {
  const next = chapter + step;
  if (next >= 1 && next <= book.chapters) return { book, chapter: next };
  const neighbour = books[book.order - 1 + step];
  if (!neighbour) return null;
  return { book: neighbour, chapter: step === 1 ? 1 : neighbour.chapters };
}

/** Book groups used to lay out the book lists. */
export const bookGroups = [
  { key: "law", from: "GEN", to: "DEU" },
  { key: "history", from: "JOS", to: "EST" },
  { key: "wisdom", from: "JOB", to: "SNG" },
  { key: "majorProphets", from: "ISA", to: "DAN" },
  { key: "minorProphets", from: "HOS", to: "MAL" },
  { key: "gospels", from: "MAT", to: "JHN" },
  { key: "acts", from: "ACT", to: "ACT" },
  { key: "letters", from: "ROM", to: "JUD" },
  { key: "prophecy", from: "REV", to: "REV" },
] as const satisfies readonly { key: string; from: BookId; to: BookId }[];

export function groupsIn(testament: Testament) {
  return bookGroups
    .filter((g) => getBook(g.from).testament === testament)
    .map((g) => ({
      key: g.key,
      books: books.filter((b) => b.order >= getBook(g.from).order && b.order <= getBook(g.to).order),
    }));
}

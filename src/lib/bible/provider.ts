import "server-only";
import fs from "node:fs";
import path from "node:path";
import type { BookId } from "./books";
import { translations, type Translation } from "./translations";
import type { BookText, Chapter, ChapterBlock, TextBlock } from "./types";

/**
 * Where Scripture text comes from. A licensed source could implement this
 * interface later without changes to the reader, search or saved data.
 */
export interface ScriptureProvider {
  getBook(translation: Translation, book: BookId): BookText;
  /** Last verse number of every chapter of a book. */
  getVerseCounts(translation: Translation, book: BookId): number[];
}

const cache = new Map<string, unknown>();

/** Read-only files in data/bible. Parsed once per server process. */
function readJson<T>(translation: string, file: string): T {
  const key = `${translation}/${file}`;
  let value = cache.get(key);
  if (!value) {
    const location = path.join(/* turbopackIgnore: true */ process.cwd(), "data", "bible", translation, `${file}.json`);
    value = JSON.parse(fs.readFileSync(location, "utf8"));
    cache.set(key, value);
  }
  return value as T;
}

const bundled: ScriptureProvider = {
  getBook: (translation, book) => readJson<BookText>(translation.id, book),
  getVerseCounts: (translation, book) => readJson<Record<BookId, number[]>>(translation.id, "index")[book],
};

const providers: Record<Translation["provider"], ScriptureProvider> = { bundled };

function providerFor(translation: Translation) {
  // Defence in depth: text of an uncleared translation is never served.
  if (translation.status !== "active" || !translations.includes(translation)) {
    throw new Error(`Translation not available: ${translation.id}`);
  }
  return providers[translation.provider];
}

export const getBookText = (translation: Translation, book: BookId) =>
  providerFor(translation).getBook(translation, book);

export const getVerseCounts = (translation: Translation, book: BookId) =>
  providerFor(translation).getVerseCounts(translation, book);

export function getChapter(translation: Translation, book: BookId, chapter: number): Chapter {
  const found = getBookText(translation, book).chapters[chapter - 1];
  if (!found) throw new Error(`No such chapter: ${book} ${chapter}`);
  return found;
}

const isText = (block: ChapterBlock): block is TextBlock => "v" in block;

/** Verses of a chapter as plain text, in order. */
export function chapterVerses(chapter: Chapter) {
  const verses = new Map<number, string>();
  for (const block of chapter.blocks) {
    if (!isText(block)) continue;
    for (const [n, text] of block.v) verses.set(n, verses.has(n) ? `${verses.get(n)} ${text}` : text);
  }
  return verses;
}

/** Exact text of a verse or range, or null if any verse is missing. */
export function getPassageText(
  translation: Translation,
  book: BookId,
  chapter: number,
  verse: number,
  endVerse?: number | null,
): string | null {
  const verses = chapterVerses(getChapter(translation, book, chapter));
  const parts: string[] = [];
  for (let n = verse; n <= (endVerse ?? verse); n++) {
    const text = verses.get(n);
    if (!text) return null;
    parts.push(text);
  }
  return parts.join(" ");
}

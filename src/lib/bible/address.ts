import { getBookBySlug, parseChapter, type BibleBook } from "./books";
import { bibleRoutes } from "./paths";
import { passagePath } from "./reference";
import { defaultTranslationId, translations } from "./translations";

export type PassageAddress = {
  /** As written in the address; it may be one we do not have. */
  translation: string;
  /** Whether the address names the translation. */
  explicit: boolean;
  book: BibleBook | null;
  chapter: number | null;
};

/**
 * Reads the part of the address after /bible/. Understands "john", "john/3",
 * "web", "web/john" and "web/john/3"; null means the page does not exist.
 */
export function parsePassageAddress(parts: readonly string[]): PassageAddress | null {
  const explicit = getBookBySlug(parts[0] ?? "") === null;
  const translation = explicit ? (parts[0] ?? "") : defaultTranslationId;
  const [slug, number, ...rest] = explicit ? parts.slice(1) : parts;
  if (rest.length > 0 || !/^[a-z0-9]{2,20}$/i.test(translation)) return null;
  if (slug === undefined) {
    // A lone unknown word is more likely a mistyped book than a translation.
    return translations.some((t) => t.id === translation) ? { translation, explicit, book: null, chapter: null } : null;
  }
  const book = getBookBySlug(slug);
  if (!book) return null;
  const chapter = number === undefined ? null : parseChapter(book, number);
  if (number !== undefined && !chapter) return null;
  return { translation, explicit, book, chapter };
}

const pages = new Set<string>(Object.values(bibleRoutes));

/**
 * For the proxy, with the locale already removed from the path: whether a
 * passage does not exist, or has moved to its short address. Null for pages
 * that are not passages.
 */
export function checkBiblePath(path: string): { missing?: true; redirect?: string } | null {
  const clean = path.replace(/\/+$/, "");
  if (!clean.startsWith("/bible/") || pages.has(clean)) return null;
  const address = parsePassageAddress(clean.slice("/bible/".length).split("/"));
  if (!address) return { missing: true };
  if (!address.explicit || address.translation !== defaultTranslationId) return null;
  return { redirect: address.book ? passagePath(defaultTranslationId, address.book.id, address.chapter) : bibleRoutes.books };
}

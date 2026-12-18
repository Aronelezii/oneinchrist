import "server-only";
import { books, type BookId, type Testament } from "./books";
import { chapterVerses, getBookText } from "./provider";
import { hasPhrase, matches, normalizeText, searchLimits, type SearchQuery } from "./search-text";
import type { Translation } from "./translations";

type IndexedVerse = { book: BookId; chapter: number; verse: number; text: string; normalized: string };
export type SearchHit = Pick<IndexedVerse, "book" | "chapter" | "verse" | "text">;
export type SearchScope = { testament?: Testament | null; book?: BookId | null };
export type SearchPage = { hits: SearchHit[]; total: number; page: number; pages: number };

const indexes = new Map<string, IndexedVerse[]>();

/** Built once per server process, on the first search (about 31,000 verses). */
function indexFor(translation: Translation) {
  let index = indexes.get(translation.id);
  if (!index) {
    index = [];
    for (const { id } of books) {
      for (const chapter of getBookText(translation, id).chapters) {
        for (const [verse, text] of chapterVerses(chapter)) {
          index.push({ book: id, chapter: chapter.n, verse, text, normalized: normalizeText(text) });
        }
      }
    }
    indexes.set(translation.id, index);
  }
  return index;
}

/**
 * Word search in one translation. Results are in Bible order; for several
 * words, verses with the words side by side come first.
 */
export function searchScripture(
  translation: Translation,
  query: SearchQuery,
  scope: SearchScope = {},
  page = 1,
): SearchPage {
  const allowed = new Set(
    books
      .filter((b) => (scope.book ? b.id === scope.book : !scope.testament || b.testament === scope.testament))
      .map((b) => b.id),
  );
  const found = indexFor(translation).filter((v) => allowed.has(v.book) && matches(v.normalized, query));
  const ordered =
    query.exact || query.words.length < 2
      ? found
      : [
          ...found.filter((v) => hasPhrase(v.normalized, query)),
          ...found.filter((v) => !hasPhrase(v.normalized, query)),
        ];
  const pages = Math.max(1, Math.ceil(ordered.length / searchLimits.pageSize));
  const current = Math.min(Math.max(1, page), pages);
  const start = (current - 1) * searchLimits.pageSize;
  return {
    hits: ordered
      .slice(start, start + searchLimits.pageSize)
      .map(({ book, chapter, verse, text }) => ({ book, chapter, verse, text })),
    total: ordered.length,
    page: current,
    pages,
  };
}

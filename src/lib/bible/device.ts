import { books, isBookId, type BookId } from "./books";
import { defaultTranslationId, getTranslation } from "./translations";

/**
 * What this browser remembers about reading: recent chapters for visitors
 * without an account, and favourite books. It is never sent to the server.
 * To move favourites into accounts later, keep this shape and load it from
 * the database instead.
 */
export type RecentChapter = { translation: string; book: BookId; chapter: number; openedAt: string };
export type DeviceLibrary = { recent: RecentChapter[]; favorites: BookId[] };

export const emptyLibrary: DeviceLibrary = { recent: [], favorites: [] };
export const recentLimit = 6;

/** Stored data may be old or edited by hand, so only keep what is valid. */
export function normalizeLibrary(value: unknown): DeviceLibrary {
  const data = (typeof value === "object" && value !== null ? value : {}) as Record<string, unknown>;
  const recent: RecentChapter[] = [];
  for (const item of Array.isArray(data.recent) ? data.recent : []) {
    const { translation, book, chapter, openedAt } = (item ?? {}) as Record<string, unknown>;
    const found = isBookId(book) ? books.find((b) => b.id === book) : undefined;
    if (!found || !Number.isInteger(chapter) || (chapter as number) < 1 || (chapter as number) > found.chapters) continue;
    if (typeof openedAt !== "string" || Number.isNaN(Date.parse(openedAt))) continue;
    if (recent.some((r) => r.book === found.id && r.chapter === chapter)) continue;
    recent.push({
      translation: getTranslation(translation)?.id ?? defaultTranslationId,
      book: found.id,
      chapter: chapter as number,
      openedAt,
    });
  }
  const favorites = Array.isArray(data.favorites) ? data.favorites : [];
  return { recent: recent.slice(0, recentLimit), favorites: [...new Set(favorites.filter(isBookId))] };
}

/** Puts a chapter first, once. */
export const withRecent = (library: DeviceLibrary, item: RecentChapter): DeviceLibrary => ({
  ...library,
  recent: [item, ...library.recent.filter((r) => r.book !== item.book || r.chapter !== item.chapter)].slice(0, recentLimit),
});

export const withFavorite = (library: DeviceLibrary, book: BookId, on: boolean): DeviceLibrary => ({
  ...library,
  favorites: on ? [...library.favorites.filter((b) => b !== book), book] : library.favorites.filter((b) => b !== book),
});

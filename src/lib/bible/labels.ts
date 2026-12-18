import type { BookId } from "./books";
import { formatReference } from "./reference";

/** The `BibleBooks` translator, on the server or in the browser. */
export type BookTranslator = (key: `names.${BookId}` | "psalm") => string;

/** Name of a book in the interface language. */
export const bookLabel = (t: BookTranslator, book: BookId) => t(`names.${book}`);

/** "John 3:16". A single psalm is "Psalm 23", although the book is "Psalms". */
export function referenceLabel(
  t: BookTranslator,
  book: BookId,
  chapter?: number | null,
  verse?: number | null,
  endVerse?: number | null,
) {
  return formatReference(book === "PSA" && chapter ? t("psalm") : t(`names.${book}`), chapter, verse, endVerse);
}

import "server-only";
import type { BookId } from "./books";
import { getPassageText } from "./provider";
import { decodePassage } from "./reference";
import { activeTranslations, getTranslation, type Translation } from "./translations";
import { fromReference } from "./versification";

export type Quotation = {
  translation: Translation;
  book: BookId;
  chapter: number;
  verse: number;
  endVerse: number | null;
  text: string;
};

/**
 * The words of a passage such as "PSA.23.1-3", from the preferred translation
 * or the first one that has it. Null when nothing can be shown.
 */
export function getQuotation(passage: string, translationId?: string): Quotation | null {
  const ref = decodePassage(passage);
  if (!ref) return null;
  const preferred = getTranslation(translationId);
  const candidates = [...new Set([...(preferred ? [preferred] : []), ...activeTranslations])].filter(
    (t) => t.permissions.share,
  );
  for (const translation of candidates) {
    try {
      const start = fromReference(translation.versification, ref.book, ref);
      const endVerse = ref.endVerse ? start.verse + (ref.endVerse - ref.verse) : null;
      const text = getPassageText(translation, ref.book, start.chapter, start.verse, endVerse);
      if (text) return { translation, book: ref.book, ...start, endVerse, text };
    } catch {
      // Source unavailable: try the next translation.
    }
  }
  return null;
}

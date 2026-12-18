import { encodePassage } from "@/lib/bible/reference";
import type { BookId } from "@/lib/bible/books";
import { socialRoutes } from "@/lib/site";

export type SharedVerse = {
  reference: string;
  text: string;
  abbreviation: string;
  attribution: string;
  /** Absolute address of the passage. */
  url: string;
};

/** “Verse text” — John 3:16 (WEB), with the credit line and the link. */
export const shareText = ({ text, reference, abbreviation, attribution }: Omit<SharedVerse, "url">) =>
  `“${text}”\n${reference} (${abbreviation})\n${attribution}`;

/** Native share sheet if there is one, otherwise the clipboard. */
export async function shareVerse(verse: SharedVerse): Promise<"shared" | "copied" | "failed"> {
  const text = shareText(verse);
  try {
    if (typeof navigator.share === "function") {
      await navigator.share({ title: verse.reference, text, url: verse.url });
      return "shared";
    }
    await navigator.clipboard.writeText(`${text}\n${verse.url}`);
    return "copied";
  } catch (error) {
    return (error as Error)?.name === "AbortError" ? "shared" : "failed";
  }
}

/** The post form, filled in with a verse. Nothing is posted until the member does. */
export const createVersePostPath = (
  translation: string,
  book: BookId,
  chapter: number,
  verse: number,
  endVerse?: number | null,
) => `${socialRoutes.create}?verse=${encodePassage(book, chapter, verse, endVerse)}&translation=${translation}`;

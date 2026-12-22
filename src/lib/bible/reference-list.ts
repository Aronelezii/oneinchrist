import { books } from "./books";
import { bookLabel, type BookTranslator } from "./labels";
import { passagePath } from "./reference";
import { getDefaultTranslation } from "./translations";

export type ListedReference = {
  text: string;
  /** Address in the Bible reader, or null if the text is not a known passage. */
  href: string | null;
};

/**
 * Splits a list such as "John 1:1–14 · Mark 2:1–12", written in the interface
 * language, into references with their address in the Bible reader. A range
 * opens at its first verse.
 */
export function splitReferenceList(t: BookTranslator, list: string): ListedReference[] {
  return list.split(" · ").map((text) => {
    const match = /^(.+) (\d+):(\d+)/.exec(text);
    if (!match) return { text, href: null };
    const [, name, chapter, verse] = match;
    const book = books.find(({ id }) => bookLabel(t, id) === name || (id === "PSA" && t("psalm") === name));
    return {
      text,
      href: book ? passagePath(getDefaultTranslation().id, book.id, Number(chapter), Number(verse)) : null,
    };
  });
}

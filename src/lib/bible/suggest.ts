import { books, type BookId } from "./books";
import { parseReference, type Reference } from "./reference";

const fold = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .trim();

/**
 * Places the reader may mean while typing in the search box: the passage, if
 * it reads as a reference, then books whose name has a word starting with it.
 */
export function suggestPassages(input: string, label: (book: BookId) => string, limit = 6): Reference[] {
  const text = fold(input);
  if (!text || text.length > 80) return [];
  const reference = parseReference(input);
  const found: Reference[] = reference ? [reference] : [];
  if (!reference?.chapter) {
    const matches = (name: string) => {
      const folded = fold(name);
      return folded.startsWith(text) || folded.split(" ").some((word) => word.startsWith(text));
    };
    for (const book of books) {
      if (book.id !== reference?.book && (matches(label(book.id)) || matches(book.name))) {
        found.push({ book: book.id, chapter: null, verse: null, endVerse: null });
      }
    }
  }
  return found.slice(0, limit);
}

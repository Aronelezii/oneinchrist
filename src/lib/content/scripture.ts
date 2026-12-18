import { getBook, isBookId } from "@/lib/bible/books";
import { decodePassage, encodePassage, passagePath } from "@/lib/bible/reference";
import { defaultTranslationId } from "@/lib/bible/translations";
import type { ContentBlock, ContentItem, ScriptureReference } from "./types";

/** Reads "ROM.8.26", "PSA.23.1-3" or "PSA.23"; null if there is no such passage. */
export function parseScripture(code: string): ScriptureReference | null {
  const whole = code.match(/^([A-Z0-9]{3})\.([1-9]\d{0,2})$/);
  if (whole) {
    const [, book, chapter] = whole;
    return isBookId(book) && Number(chapter) <= getBook(book).chapters
      ? { book, chapter: Number(chapter), verse: null, endVerse: null }
      : null;
  }
  return decodePassage(code);
}

/** For content files: a mistyped reference stops the build instead of reaching a reader. */
export function scripture(code: string): ScriptureReference {
  const reference = parseScripture(code);
  if (!reference) throw new Error(`Unknown Scripture reference in content: ${code}`);
  return reference;
}

export const scriptureCode = ({ book, chapter, verse, endVerse }: ScriptureReference) =>
  verse ? encodePassage(book, chapter, verse, endVerse) : `${book}.${chapter}`;

export const scripturePath = ({ book, chapter, verse }: ScriptureReference) =>
  passagePath(defaultTranslationId, book, chapter, verse);

export type TextPart = { text: string } | { reference: ScriptureReference };

/** Splits text at its [[ROM.8.26]] citations. */
export function splitCitations(text: string): TextPart[] {
  return text
    .split(/(\[\[[^\]]+\]\])/)
    .filter(Boolean)
    .map((part) => (part.startsWith("[[") ? { reference: scripture(part.slice(2, -2)) } : { text: part }));
}

const textsOf = (blocks: ContentBlock[]) =>
  blocks.flatMap((b) => (b.type === "paragraph" ? [b.text] : b.type === "list" ? b.items : []));

export const blocksOf = (item: ContentItem): ContentBlock[] =>
  item.kind === "devotional" ? item.reflection : [...item.introduction, ...item.sections.flatMap((s) => s.blocks)];

/** All of a piece's own words, without titles or quoted Scripture. */
export const proseOf = (item: ContentItem): string[] => [
  ...textsOf(blocksOf(item)),
  ...(item.kind === "devotional" ? [...item.application, ...item.questions, item.prayer] : []),
];

/** Every passage quoted or cited in a piece, once, in order. */
export function referencesIn(item: ContentItem): ScriptureReference[] {
  const found = new Map<string, ScriptureReference>();
  const add = (reference: ScriptureReference) => {
    const code = scriptureCode(reference);
    if (!found.has(code)) found.set(code, reference);
  };
  if (item.kind === "devotional") add(item.scripture);
  for (const block of blocksOf(item)) {
    if (block.type === "scripture") add(block.reference);
    else for (const text of textsOf([block])) for (const part of splitCitations(text)) if ("reference" in part) add(part.reference);
  }
  if (item.kind === "devotional") {
    for (const text of [...item.application, ...item.questions, item.prayer]) {
      for (const part of splitCitations(text)) if ("reference" in part) add(part.reference);
    }
  }
  return [...found.values()];
}

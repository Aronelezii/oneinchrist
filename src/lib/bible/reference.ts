import { books, getBook, verseCount, type BookId } from "./books";
import { defaultTranslationId, findTranslationByAbbreviation } from "./translations";
import { isLocalOnlyVerse } from "./versification";

export type Reference = {
  book: BookId;
  chapter: number | null;
  verse: number | null;
  /** Last verse of a range, when it is longer than one verse. */
  endVerse: number | null;
};

/** Other common ways to write a book, already normalized. */
const aliases: Partial<Record<BookId, string[]>> = {
  GEN: ["gn"],
  EXO: ["ex"],
  LEV: ["lv"],
  NUM: ["nm", "nu"],
  DEU: ["dt"],
  JDG: ["jdg", "jgs"],
  RUT: ["ru"],
  "1SA": ["1 sm"],
  "2SA": ["2 sm"],
  "1KI": ["1 kin"],
  "2KI": ["2 kin"],
  "1CH": ["1 chron"],
  "2CH": ["2 chron"],
  JOB: ["jb"],
  PSA: ["psalm", "pss", "psa"],
  PRO: ["prv", "pr"],
  ECC: ["eccles"],
  SNG: ["song of songs", "canticles", "sg"],
  JER: ["jr"],
  EZK: ["ezk"],
  DAN: ["dn"],
  OBA: ["ob"],
  MAT: ["mt"],
  MRK: ["mk", "mrk"],
  LUK: ["lk"],
  JHN: ["jn", "jhn"],
  ACT: ["acts of the apostles"],
  ROM: ["rm"],
  PHP: ["php"],
  PHM: ["philem", "phm"],
  "1TH": ["1 thes"],
  "2TH": ["2 thes"],
  "1TI": ["1 tm"],
  "2TI": ["2 tm"],
  JAS: ["jm"],
  "1PE": ["1 pt"],
  "2PE": ["2 pt"],
  "1JN": ["1 jn"],
  "2JN": ["2 jn"],
  "3JN": ["3 jn"],
  REV: ["revelations", "rv"],
};

const ordinals: Record<string, string> = {
  i: "1",
  ii: "2",
  iii: "3",
  first: "1",
  second: "2",
  third: "3",
  "1st": "1",
  "2nd": "2",
  "3rd": "3",
};

function normalizeBook(value: string) {
  const text = value.toLowerCase().replace(/\./g, " ").replace(/\s+/g, " ").trim();
  const numbered = text.match(/^(iii|ii|i|first|second|third|1st|2nd|3rd)\s+(.+)$/);
  if (numbered) return `${ordinals[numbered[1]]} ${numbered[2]}`;
  return text.replace(/^([123])\s*(?=[a-z])/, "$1 ");
}

const bookNames = new Map<string, BookId>();
for (const b of books) {
  for (const name of [b.name, b.abbreviation, ...(aliases[b.id] ?? [])]) bookNames.set(normalizeBook(name), b.id);
}

function findBook(value: string, allowPrefix: boolean): BookId | null {
  const name = normalizeBook(value);
  const exact = bookNames.get(name);
  if (exact) return exact;
  if (!allowPrefix || name.replace(/[^a-z]/g, "").length < 3) return null;
  const matches = books.filter((b) => normalizeBook(b.name).startsWith(name));
  return matches.length === 1 ? matches[0].id : null;
}

const verseExists = (book: BookId, chapter: number, verse: number) =>
  verse >= 1 && (verse <= verseCount(book, chapter) || isLocalOnlyVerse(book, { chapter, verse }));

const referencePattern =
  /^((?:[123]\s*|1st\s|2nd\s|3rd\s)?[^\d:]+?)(?:\s*(\d{1,3})(?:\s*[:.,]\s*(\d{1,3})|\s+(\d{1,3}))?(?:\s*-\s*(\d{1,3}))?)?$/i;

/**
 * Understands "John 3:16", "Psalm 23", "1 Jn 4.8", "Rom 8:1–2 (WEB)",
 * "Jude 5" and plain book names. Returns null for anything that does not
 * exist, so an impossible reference is never turned into a link.
 */
export function parseReference(input: string): Reference | null {
  const text = input
    .replace(/\([^)]*\)\s*$/, "")
    .replace(/[–—−]/g, "-")
    .trim();
  if (!text || text.length > 80) return null;
  const match = text.match(referencePattern);
  if (!match) return null;
  const [, name, first, colonVerse, spacedVerse, endText] = match;
  const book = findBook(name, first !== undefined);
  if (!book) return null;
  if (first === undefined) return { book, chapter: null, verse: null, endVerse: null };

  let chapter = Number(first);
  const verseText = colonVerse ?? spacedVerse;
  let verse = verseText === undefined ? null : Number(verseText);
  // Books with one chapter are usually cited by verse: "Jude 5".
  if (getBook(book).chapters === 1 && verse === null && chapter > 1) {
    verse = chapter;
    chapter = 1;
  }
  if (chapter < 1 || chapter > getBook(book).chapters) return null;
  if (verse === null) return { book, chapter, verse: null, endVerse: null };
  if (!verseExists(book, chapter, verse)) return null;
  const end = endText ? Number(endText) : null;
  if (end !== null && (end < verse || !verseExists(book, chapter, end))) return null;
  return { book, chapter, verse, endVerse: end !== null && end > verse ? end : null };
}

/** The translation named at the end of a reference, as in "John 3:16 (WEB)". */
export function translationInReference(input: string) {
  const match = input.match(/\(([^)]{1,20})\)\s*$/);
  return match ? findTranslationByAbbreviation(match[1].trim()) : null;
}

/** "John 3:16", "Psalm 23:1–6". The caller supplies the translated book name. */
export function formatReference(
  bookName: string,
  chapter?: number | null,
  verse?: number | null,
  endVerse?: number | null,
) {
  if (!chapter) return bookName;
  if (!verse) return `${bookName} ${chapter}`;
  return `${bookName} ${chapter}:${verse}${endVerse && endVerse > verse ? `–${endVerse}` : ""}`;
}

/** Address of a passage in the reader. The default translation is left out: /bible/john/3. */
export function passagePath(translation: string, book: BookId, chapter?: number | null, verse?: number | null) {
  const base = `/bible/${translation === defaultTranslationId ? "" : `${translation}/`}${getBook(book).slug}`;
  if (!chapter) return base;
  return `${base}/${chapter}${verse ? `#v${verse}` : ""}`;
}

/** Compact form for URLs: "JHN.3.16" or "PSA.23.1-6". */
export const encodePassage = (book: BookId, chapter: number, verse: number, endVerse?: number | null) =>
  `${book}.${chapter}.${verse}${endVerse && endVerse > verse ? `-${endVerse}` : ""}`;

export function decodePassage(value: unknown) {
  if (typeof value !== "string") return null;
  const match = value.match(/^([A-Z0-9]{3})\.(\d{1,3})\.(\d{1,3})(?:-(\d{1,3}))?$/);
  const book = match && books.find((b) => b.id === match[1]);
  if (!match || !book) return null;
  const ref = parseReference(`${book.name} ${match[2]}:${match[3]}${match[4] ? `-${match[4]}` : ""}`);
  return ref?.chapter && ref.verse
    ? { book: ref.book, chapter: ref.chapter, verse: ref.verse, endVerse: ref.endVerse }
    : null;
}

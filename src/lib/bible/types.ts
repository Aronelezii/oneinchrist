import type { BookId } from "./books";
import type { HighlightColor, ProgressStatus, ReaderPreferences } from "./constants";

/**
 * A block of a chapter. `s` is the style:
 *   p  paragraph            m  paragraph without indent
 *   i  indented paragraph   l  list item
 *   q  line of poetry       r  second-level line of poetry
 *   d  psalm title          sp speaker          ms  section heading
 * `v` holds [verse number, text] pairs; a verse may continue in the next
 * block. `g` marks a blank line before the block. Headings have `t` instead.
 */
export type TextBlock = { s: "p" | "m" | "i" | "l" | "q" | "r"; v: [number, string][]; g?: 1 };
export type HeadingBlock = { s: "d" | "sp" | "ms"; t: string };
export type ChapterBlock = TextBlock | HeadingBlock;
export type Chapter = { n: number; blocks: ChapterBlock[] };
export type BookText = { id: BookId; chapters: Chapter[] };

/** What the reader needs to know about a translation. */
export type TranslationInfo = {
  id: string;
  name: string;
  abbreviation: string;
  languageCode: string;
  attribution: string;
  canCopy: boolean;
  canShare: boolean;
};

export type NoteView = {
  id: string;
  book: BookId;
  chapter: number;
  verse: number | null;
  title: string;
  content: string;
  updatedAt: string;
};

/** A member's own marks on one chapter, in the translation's numbering. */
export type ChapterUserData = {
  highlights: Record<number, HighlightColor>;
  bookmarks: number[];
  notes: NoteView[];
  progress: ProgressStatus | null;
  preferences: ReaderPreferences | null;
  /** The saved data could not be read. */
  failed: boolean;
};

export type BookmarkView = {
  id: string;
  translation: string;
  book: BookId;
  chapter: number;
  verse: number;
  label: string | null;
  text: string | null;
  createdAt: string;
};

export type HighlightView = Omit<BookmarkView, "label"> & { color: HighlightColor };

export type HistoryView = {
  id: string;
  translation: string;
  book: BookId;
  chapter: number;
  lastOpenedAt: string;
  status: ProgressStatus | null;
};

export type BookProgress = {
  book: BookId;
  opened: number;
  read: number;
  completed: number;
  lastOpenedAt: string | null;
};

export type BibleActionResult<T extends object = object> = ({ ok: true } & T) | { ok: false; error: BibleErrorKey };

export type BibleErrorKey =
  | "notConfigured"
  | "signInRequired"
  | "invalidReference"
  | "invalidInput"
  | "noteRequired"
  | "noteTooLong"
  | "titleTooLong"
  | "labelTooLong"
  | "notFound"
  | "rateLimited"
  | "generic";

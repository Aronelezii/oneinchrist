import { z } from "zod";
import { bookIds, getBook, verseCount, type BookId } from "./books";
import { bibleLimits, highlightColors, preferenceRange, progressStatuses, readingThemes } from "./constants";
import { getTranslation } from "./translations";
import type { BibleErrorKey } from "./types";
import { toReference } from "./versification";

/** Error messages are translation keys (Bible reader errors). */
const key = (value: BibleErrorKey) => value;

const bookSchema = z.enum(bookIds, { error: key("invalidReference") });
const numberSchema = z.int({ error: key("invalidReference") }).min(1, key("invalidReference")).max(200, key("invalidReference"));

const chapterExists = ({ book, chapter }: { book: BookId; chapter: number }) => chapter <= getBook(book).chapters;

/** A chapter. Chapter numbers are the same in every translation. */
export const chapterSchema = z
  .object({ book: bookSchema, chapter: numberSchema })
  .refine(chapterExists, key("invalidReference"));

export const openedSchema = z
  .object({ translation: z.string(), book: bookSchema, chapter: numberSchema })
  .refine((v) => getTranslation(v.translation) && chapterExists(v), key("invalidReference"));

/**
 * A verse as numbered in a translation. The result carries the reference
 * numbering used in the database.
 */
export const verseSchema = z
  .object({ translation: z.string(), book: bookSchema, chapter: numberSchema, verse: numberSchema })
  .transform((value, ctx) => {
    const translation = getTranslation(value.translation);
    const position = translation && toReference(translation.versification, value.book, value);
    if (!translation || !position || position.verse > verseCount(value.book, position.chapter)) {
      ctx.addIssue({ code: "custom", message: key("invalidReference") });
      return z.NEVER;
    }
    return { translation: translation.id, book: value.book, chapter: position.chapter, verse: position.verse };
  });

export const colorSchema = z.enum(highlightColors, { error: key("invalidInput") }).nullable();
export const progressSchema = z.enum(progressStatuses, { error: key("invalidInput") }).nullable();

const tidy = (value: string) => value.replace(/\r\n?/g, "\n").replace(/\u0000/g, "").trim();

export const labelSchema = z
  .string({ error: key("invalidInput") })
  .transform((v) => tidy(v).replace(/\s+/g, " "))
  .pipe(z.string().max(bibleLimits.bookmarkLabel, key("labelTooLong")));

export const noteTextSchema = z.object({
  title: z
    .string({ error: key("invalidInput") })
    .transform((v) => tidy(v).replace(/\s+/g, " "))
    .pipe(z.string().max(bibleLimits.noteTitle, key("titleTooLong"))),
  content: z
    .string({ error: key("invalidInput") })
    .transform(tidy)
    .pipe(z.string().min(1, key("noteRequired")).max(bibleLimits.noteContent, key("noteTooLong"))),
});

export const idSchema = z.uuid({ error: key("notFound") });

export const preferencesSchema = z.object({
  translation: z.string().refine((id) => getTranslation(id) !== null, key("invalidInput")),
  fontSize: z.int().min(preferenceRange.fontSize.min).max(preferenceRange.fontSize.max),
  lineSpacing: z.int().min(preferenceRange.lineSpacing.min).max(preferenceRange.lineSpacing.max),
  width: z.int().min(preferenceRange.width.min).max(preferenceRange.width.max),
  theme: z.enum(readingThemes),
});

const knownErrors: readonly string[] = [
  "invalidReference",
  "invalidInput",
  "noteRequired",
  "noteTooLong",
  "titleTooLong",
  "labelTooLong",
  "notFound",
] satisfies BibleErrorKey[];

export function firstError(error: z.ZodError): BibleErrorKey {
  const message = error.issues[0]?.message;
  return knownErrors.includes(message) ? (message as BibleErrorKey) : "invalidInput";
}

/** Turn a database error into a message key without leaking details. */
export function dbErrorKey(error: { code?: string; message?: string } | null | undefined): BibleErrorKey {
  if (error?.message?.includes("oic:invalid_reference")) return "invalidReference";
  if (error?.code === "42501") return "signInRequired";
  return "generic";
}

/** A page number from the address bar. */
export function pageParam(value: unknown) {
  const raw = Array.isArray(value) ? value[0] : value;
  return typeof raw === "string" && /^[1-9]\d{0,3}$/.test(raw) ? Number(raw) : 1;
}

/** A search of the member's own notes. */
export function noteSearchParam(value: unknown) {
  const raw = Array.isArray(value) ? value[0] : value;
  return typeof raw === "string" ? raw.replace(/\s+/g, " ").trim().slice(0, bibleLimits.noteSearch) : "";
}

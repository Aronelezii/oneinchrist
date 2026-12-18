"use server";

import { z } from "zod";
import { rateLimit } from "@/lib/auth/rate-limit";
import { getSessionUser } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import type { BookId } from "./books";
import { getTranslation } from "./translations";
import type { BibleActionResult, BibleErrorKey, NoteView } from "./types";
import {
  chapterSchema,
  colorSchema,
  dbErrorKey,
  firstError,
  idSchema,
  labelSchema,
  noteTextSchema,
  openedSchema,
  preferencesSchema,
  progressSchema,
  verseSchema,
} from "./validation";
import { fromReference } from "./versification";

/**
 * Write side of personal Bible study. Every action reads the member from the
 * session (never from the browser), validates its input with Zod, and writes
 * through the member's own Supabase client, so Row Level Security applies.
 * Nothing here publishes anything: notes, highlights, bookmarks and history
 * are only ever visible to their owner.
 */

const fail = (error: BibleErrorKey) => ({ ok: false as const, error });

async function member(action: string, limit = 60) {
  if (!isSupabaseConfigured()) return { error: "notConfigured" as const };
  const user = await getSessionUser();
  if (!user) return { error: "signInRequired" as const };
  if (!(await rateLimit(`bible:${action}`, { limit, windowMs: 60_000 })).ok) return { error: "rateLimited" as const };
  return { userId: user.id, supabase: await createClient() };
}

type VerseInput = { translation: string; book: string; chapter: number; verse: number };

export async function setHighlightAction(verse: VerseInput, color: string | null): Promise<BibleActionResult> {
  const parsed = z.object({ verse: verseSchema, color: colorSchema }).safeParse({ verse, color });
  if (!parsed.success) return fail(firstError(parsed.error));
  const m = await member("highlight", 120);
  if ("error" in m) return fail(m.error!);
  const at = parsed.data.verse;

  const { error } = parsed.data.color
    ? await m.supabase.from("user_bible_highlights").upsert(
        {
          user_id: m.userId,
          translation_id: at.translation,
          book_id: at.book,
          chapter_number: at.chapter,
          verse_number: at.verse,
          color: parsed.data.color,
        },
        { onConflict: "user_id,book_id,chapter_number,verse_number" },
      )
    : await m.supabase
        .from("user_bible_highlights")
        .delete()
        .eq("user_id", m.userId)
        .eq("book_id", at.book)
        .eq("chapter_number", at.chapter)
        .eq("verse_number", at.verse);
  return error ? fail(dbErrorKey(error)) : { ok: true };
}

export async function setBookmarkAction(verse: VerseInput, saved: boolean): Promise<BibleActionResult> {
  const parsed = z.object({ verse: verseSchema, saved: z.boolean() }).safeParse({ verse, saved });
  if (!parsed.success) return fail(firstError(parsed.error));
  const m = await member("bookmark", 120);
  if ("error" in m) return fail(m.error!);
  const at = parsed.data.verse;

  const { error } = parsed.data.saved
    ? await m.supabase.from("user_bible_bookmarks").upsert(
        {
          user_id: m.userId,
          translation_id: at.translation,
          book_id: at.book,
          chapter_number: at.chapter,
          verse_number: at.verse,
        },
        { onConflict: "user_id,book_id,chapter_number,verse_number" },
      )
    : await m.supabase
        .from("user_bible_bookmarks")
        .delete()
        .eq("user_id", m.userId)
        .eq("book_id", at.book)
        .eq("chapter_number", at.chapter)
        .eq("verse_number", at.verse);
  return error ? fail(dbErrorKey(error)) : { ok: true };
}

/** Set, change or clear (empty string) the label of a bookmark. */
export async function labelBookmarkAction(
  id: string,
  label: string,
): Promise<BibleActionResult<{ label: string | null }>> {
  const parsed = z.object({ id: idSchema, label: labelSchema }).safeParse({ id, label });
  if (!parsed.success) return fail(firstError(parsed.error));
  const m = await member("bookmark", 120);
  if ("error" in m) return fail(m.error!);
  const { data, error } = await m.supabase
    .from("user_bible_bookmarks")
    .update({ label: parsed.data.label || null })
    .eq("id", parsed.data.id)
    .eq("user_id", m.userId)
    .select("label");
  if (error) return fail(dbErrorKey(error));
  return data.length ? { ok: true, label: data[0].label } : fail("notFound");
}

type NoteInput = { translation: string; book: string; chapter: number; verse: number | null; title: string; content: string };

export async function createNoteAction(input: NoteInput): Promise<BibleActionResult<{ note: NoteView }>> {
  if (typeof input !== "object" || input === null) return fail("invalidInput");
  const parsed = input.verse === null ? openedSchema.safeParse(input) : verseSchema.safeParse(input);
  if (!parsed.success) return fail(firstError(parsed.error));
  const at: { translation: string; book: BookId; chapter: number; verse?: number } = parsed.data;
  const text = noteTextSchema.safeParse({ title: input.title, content: input.content });
  if (!text.success) return fail(firstError(text.error));
  const m = await member("note", 30);
  if ("error" in m) return fail(m.error!);

  const { data, error } = await m.supabase
    .from("user_bible_notes")
    .insert({
      user_id: m.userId,
      book_id: at.book,
      chapter_number: at.chapter,
      verse_number: at.verse ?? null,
      title: text.data.title,
      content: text.data.content,
    })
    .select("id, updated_at")
    .single();
  if (error || !data) return fail(dbErrorKey(error));

  // Answer in the numbering of the translation being read.
  const { versification } = getTranslation(at.translation)!;
  const local = at.verse
    ? fromReference(versification, at.book, { chapter: at.chapter, verse: at.verse })
    : { chapter: at.chapter, verse: null };
  return {
    ok: true,
    note: { id: data.id, book: at.book, ...local, ...text.data, updatedAt: data.updated_at },
  };
}

export async function updateNoteAction(
  id: string,
  input: { title: string; content: string },
): Promise<BibleActionResult<{ title: string; content: string; updatedAt: string }>> {
  const parsed = z.object({ id: idSchema, text: noteTextSchema }).safeParse({ id, text: input });
  if (!parsed.success) return fail(firstError(parsed.error));
  const m = await member("note", 30);
  if ("error" in m) return fail(m.error!);
  const { data, error } = await m.supabase
    .from("user_bible_notes")
    .update(parsed.data.text)
    .eq("id", parsed.data.id)
    .eq("user_id", m.userId)
    .select("updated_at");
  if (error) return fail(dbErrorKey(error));
  return data.length ? { ok: true, ...parsed.data.text, updatedAt: data[0].updated_at } : fail("notFound");
}

/** Delete one of the member's own notes, bookmarks, highlights or history entries. */
const ownTables = {
  note: "user_bible_notes",
  bookmark: "user_bible_bookmarks",
  highlight: "user_bible_highlights",
  history: "user_bible_reading_history",
} as const;

export async function deleteSavedAction(kind: keyof typeof ownTables, id: string): Promise<BibleActionResult> {
  const parsed = z
    .object({ kind: z.enum(["note", "bookmark", "highlight", "history"]), id: idSchema })
    .safeParse({ kind, id });
  if (!parsed.success) return fail(firstError(parsed.error));
  const m = await member("delete", 120);
  if ("error" in m) return fail(m.error!);
  const { data, error } = await m.supabase
    .from(ownTables[parsed.data.kind])
    .delete()
    .eq("id", parsed.data.id)
    .eq("user_id", m.userId)
    .select("id");
  if (error) return fail(dbErrorKey(error));
  return data.length ? { ok: true } : fail("notFound");
}

/** Forget every chapter the member has opened. Progress marks are kept. */
export async function clearHistoryAction(): Promise<BibleActionResult> {
  const m = await member("delete", 120);
  if ("error" in m) return fail(m.error!);
  const { error } = await m.supabase.from("user_bible_reading_history").delete().eq("user_id", m.userId);
  return error ? fail(dbErrorKey(error)) : { ok: true };
}

/** Remember that a chapter was opened. This never marks it as read. */
export async function recordOpenedAction(input: {
  translation: string;
  book: string;
  chapter: number;
}): Promise<BibleActionResult> {
  const parsed = openedSchema.safeParse(input);
  if (!parsed.success) return fail(firstError(parsed.error));
  const m = await member("opened", 120);
  if ("error" in m) return fail(m.error!);
  const { error } = await m.supabase.from("user_bible_reading_history").upsert(
    {
      user_id: m.userId,
      translation_id: parsed.data.translation,
      book_id: parsed.data.book,
      chapter_number: parsed.data.chapter,
    },
    { onConflict: "user_id,book_id,chapter_number" },
  );
  return error ? fail(dbErrorKey(error)) : { ok: true };
}

/** Mark a chapter as read or completed, or undo it with null. */
export async function setProgressAction(
  input: { book: string; chapter: number },
  status: string | null,
): Promise<BibleActionResult> {
  const parsed = z.object({ at: chapterSchema, status: progressSchema }).safeParse({ at: input, status });
  if (!parsed.success) return fail(firstError(parsed.error));
  const m = await member("progress", 120);
  if ("error" in m) return fail(m.error!);
  const { book, chapter } = parsed.data.at;
  const { error } = parsed.data.status
    ? await m.supabase.from("user_bible_reading_progress").upsert(
        { user_id: m.userId, book_id: book, chapter_number: chapter, status: parsed.data.status },
        { onConflict: "user_id,book_id,chapter_number" },
      )
    : await m.supabase
        .from("user_bible_reading_progress")
        .delete()
        .eq("user_id", m.userId)
        .eq("book_id", book)
        .eq("chapter_number", chapter);
  return error ? fail(dbErrorKey(error)) : { ok: true };
}

export async function savePreferencesAction(input: unknown): Promise<BibleActionResult> {
  const parsed = preferencesSchema.safeParse(input);
  if (!parsed.success) return fail("invalidInput");
  const m = await member("preferences", 120);
  if ("error" in m) return fail(m.error!);
  const p = parsed.data;
  const { error } = await m.supabase.from("user_bible_preferences").upsert(
    {
      user_id: m.userId,
      translation_id: p.translation,
      font_size: p.fontSize,
      line_spacing: p.lineSpacing,
      reading_width: p.width,
      reading_theme: p.theme,
    },
    { onConflict: "user_id" },
  );
  return error ? fail(dbErrorKey(error)) : { ok: true };
}

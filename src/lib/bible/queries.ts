import "server-only";
import { cache } from "react";
import { getSessionUser } from "@/lib/auth/session";
import type { Database } from "@/lib/supabase/database.types";
import { createClient } from "@/lib/supabase/server";
import { isBookId, type BookId } from "./books";
import { bibleLimits, normalizePreferences, type ProgressStatus, type ReaderPreferences } from "./constants";
import { getPassageText } from "./provider";
import { getDefaultTranslation, getTranslation, type Translation } from "./translations";
import type {
  BookmarkView,
  BookProgress,
  ChapterUserData,
  HighlightView,
  HistoryView,
  NoteView,
} from "./types";
import { fromReference, referenceChapters } from "./versification";

/**
 * Read side of personal Bible study. Every query runs as the signed-in
 * member and also filters by their id, so Row Level Security is never the
 * only line of defence. Nothing here is cached between requests.
 */

type Tables = Database["public"]["Tables"];
type NoteRow = Tables["user_bible_notes"]["Row"];

export type Page<T> = { items: T[]; total: number; page: number; pages: number } | null;

const pageSize = bibleLimits.pageSize;
const range = (page: number) => [(page - 1) * pageSize, page * pageSize - 1] as const;
const toPage = <T>(items: T[], total: number, page: number): Page<T> => ({
  items,
  total,
  page,
  pages: Math.max(1, Math.ceil(total / pageSize)),
});

/** A page past the end, for example after its last item was deleted. */
const isPastEnd = (page: number, error: { code?: string } | null, data: unknown[] | null) =>
  page > 1 && (error ? error.code === "PGRST103" : !data?.length);

/** The translation something was saved in, or the default if it is gone. */
const translationOf = (id: string) => getTranslation(id) ?? getDefaultTranslation();

/** A saved verse as it appears in a translation, with its text. */
function locate(translation: Translation, book: BookId, chapter: number, verse: number) {
  const at = fromReference(translation.versification, book, { chapter, verse });
  let text: string | null = null;
  try {
    text = getPassageText(translation, book, at.chapter, at.verse);
  } catch {
    // The text source is unavailable; the reference is still useful.
  }
  return { translation: translation.id, book, ...at, text };
}

function toNote(row: NoteRow, translation: Translation): NoteView {
  const book = row.book_id as BookId;
  const at =
    row.verse_number === null
      ? { chapter: row.chapter_number, verse: null }
      : fromReference(translation.versification, book, { chapter: row.chapter_number, verse: row.verse_number });
  return { id: row.id, book, ...at, title: row.title, content: row.content, updatedAt: row.updated_at };
}

export const getPreferences = cache(async (): Promise<ReaderPreferences | null> => {
  const user = await getSessionUser();
  if (!user) return null;
  const supabase = await createClient();
  const { data } = await supabase.from("user_bible_preferences").select("*").eq("user_id", user.id).maybeSingle();
  return data
    ? normalizePreferences({
        translation: data.translation_id,
        fontSize: data.font_size,
        lineSpacing: data.line_spacing,
        width: data.reading_width,
        theme: data.reading_theme,
      })
    : null;
});

/** Everything the member saved on one chapter. Null for visitors. */
export async function getChapterUserData(
  translation: Translation,
  book: BookId,
  chapter: number,
): Promise<ChapterUserData | null> {
  const user = await getSessionUser();
  if (!user) return null;
  const supabase = await createClient();
  const chapters = referenceChapters(translation.versification, book, chapter);
  const [highlights, bookmarks, notes, progress, preferences] = await Promise.all([
    supabase
      .from("user_bible_highlights")
      .select("chapter_number, verse_number, color")
      .eq("user_id", user.id)
      .eq("book_id", book)
      .in("chapter_number", chapters),
    supabase
      .from("user_bible_bookmarks")
      .select("chapter_number, verse_number")
      .eq("user_id", user.id)
      .eq("book_id", book)
      .in("chapter_number", chapters),
    supabase
      .from("user_bible_notes")
      .select("*")
      .eq("user_id", user.id)
      .eq("book_id", book)
      .in("chapter_number", chapters)
      .order("created_at")
      .limit(200),
    supabase
      .from("user_bible_reading_progress")
      .select("status")
      .eq("user_id", user.id)
      .eq("book_id", book)
      .eq("chapter_number", chapter)
      .maybeSingle(),
    getPreferences(),
  ]);

  /** Verse number in this chapter, or null if it is printed elsewhere. */
  const here = (row: { chapter_number: number; verse_number: number }) => {
    const at = fromReference(translation.versification, book, { chapter: row.chapter_number, verse: row.verse_number });
    return at.chapter === chapter ? at.verse : null;
  };
  const result: ChapterUserData = {
    highlights: {},
    bookmarks: [],
    notes: (notes.data ?? []).map((row) => toNote(row, translation)).filter((n) => n.chapter === chapter),
    progress: progress.data?.status ?? null,
    preferences,
    failed: Boolean(highlights.error || bookmarks.error || notes.error || progress.error),
  };
  for (const row of highlights.data ?? []) {
    const verse = here(row);
    if (verse) result.highlights[verse] = row.color;
  }
  for (const row of bookmarks.data ?? []) {
    const verse = here(row);
    if (verse) result.bookmarks.push(verse);
  }
  return result;
}

export async function getBookmarks(userId: string, book: BookId | null, page: number): Promise<Page<BookmarkView>> {
  const supabase = await createClient();
  let query = supabase.from("user_bible_bookmarks").select("*", { count: "exact" }).eq("user_id", userId);
  if (book) query = query.eq("book_id", book);
  const { data, error, count } = await query
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .range(...range(page));
  if (isPastEnd(page, error, data)) return getBookmarks(userId, book, 1);
  if (error) return null;
  return toPage(
    data.map((row) => ({
      id: row.id,
      label: row.label,
      createdAt: row.created_at,
      ...locate(translationOf(row.translation_id), row.book_id as BookId, row.chapter_number, row.verse_number),
    })),
    count ?? data.length,
    page,
  );
}

export async function getHighlights(
  userId: string,
  filter: { book: BookId | null; color: HighlightView["color"] | null },
  page: number,
): Promise<Page<HighlightView>> {
  const supabase = await createClient();
  let query = supabase.from("user_bible_highlights").select("*", { count: "exact" }).eq("user_id", userId);
  if (filter.book) query = query.eq("book_id", filter.book);
  if (filter.color) query = query.eq("color", filter.color);
  const { data, error, count } = await query
    .order("updated_at", { ascending: false })
    .order("id", { ascending: false })
    .range(...range(page));
  if (isPastEnd(page, error, data)) return getHighlights(userId, filter, 1);
  if (error) return null;
  return toPage(
    data.map((row) => ({
      id: row.id,
      color: row.color,
      createdAt: row.created_at,
      ...locate(translationOf(row.translation_id), row.book_id as BookId, row.chapter_number, row.verse_number),
    })),
    count ?? data.length,
    page,
  );
}

/** The member's notes, newest first, optionally searched and filtered. */
export async function getNotes(
  filter: { book: BookId | null; search: string },
  page: number,
): Promise<{ items: NoteView[]; page: number; hasMore: boolean } | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("search_bible_notes", {
    p_query: filter.search || undefined,
    p_book: filter.book ?? undefined,
    p_limit: pageSize + 1,
    p_offset: (page - 1) * pageSize,
  });
  if (isPastEnd(page, error, data)) return getNotes(filter, 1);
  if (error) return null;
  const translation = getDefaultTranslation();
  return {
    items: data.slice(0, pageSize).map((row) => toNote(row, translation)),
    page,
    hasMore: data.length > pageSize,
  };
}

export async function getHistory(userId: string, page: number, size: number = pageSize): Promise<Page<HistoryView>> {
  const supabase = await createClient();
  const { data, error, count } = await supabase
    .from("user_bible_reading_history")
    .select("*", { count: "exact" })
    .eq("user_id", userId)
    .order("last_opened_at", { ascending: false })
    .order("id", { ascending: false })
    .range((page - 1) * size, page * size - 1);
  if (isPastEnd(page, error, data)) return getHistory(userId, 1, size);
  if (error) return null;

  const statuses = new Map<string, ProgressStatus>();
  if (data.length) {
    const { data: progress } = await supabase
      .from("user_bible_reading_progress")
      .select("book_id, chapter_number, status")
      .eq("user_id", userId)
      .in("book_id", [...new Set(data.map((r) => r.book_id))])
      .in("chapter_number", [...new Set(data.map((r) => r.chapter_number))]);
    for (const p of progress ?? []) statuses.set(`${p.book_id}.${p.chapter_number}`, p.status);
  }
  return toPage(
    data.map((row) => ({
      id: row.id,
      translation: translationOf(row.translation_id).id,
      book: row.book_id as BookId,
      chapter: row.chapter_number,
      lastOpenedAt: row.last_opened_at,
      status: statuses.get(`${row.book_id}.${row.chapter_number}`) ?? null,
    })),
    count ?? data.length,
    page,
  );
}

/** Per book, in Bible order. Only books the member has touched. */
export const getReadingSummary = cache(async (): Promise<BookProgress[] | null> => {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("bible_reading_summary");
  if (error) return null;
  return data.map((row) => ({
    book: row.book_id as BookId,
    opened: row.opened,
    read: row.read,
    completed: row.completed,
    lastOpenedAt: row.last_opened_at,
  }));
});

/** Status of every chapter of one book: opened, read or completed. */
export async function getBookChapterStates(userId: string, book: BookId) {
  const supabase = await createClient();
  const [history, progress] = await Promise.all([
    supabase.from("user_bible_reading_history").select("chapter_number").eq("user_id", userId).eq("book_id", book),
    supabase.from("user_bible_reading_progress").select("chapter_number, status").eq("user_id", userId).eq("book_id", book),
  ]);
  if (history.error || progress.error) return null;
  const states = new Map<number, "opened" | ProgressStatus>();
  for (const row of history.data) states.set(row.chapter_number, "opened");
  for (const row of progress.data) states.set(row.chapter_number, row.status);
  return states;
}

export type SavedKind = "bookmarks" | "highlights" | "notes";

/** How many items the member saved in each book. */
export const getSavedCounts = cache(async () => {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("bible_saved_counts");
  if (error) return null;
  return data.map((row) => ({
    book: row.book_id as BookId,
    bookmarks: row.bookmarks,
    highlights: row.highlights,
    notes: row.notes,
  }));
});

/** Whether the member bookmarked a verse (reference numbering). */
export async function isBookmarked(userId: string, book: BookId, chapter: number, verse: number) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("user_bible_bookmarks")
    .select("id")
    .eq("user_id", userId)
    .eq("book_id", book)
    .eq("chapter_number", chapter)
    .eq("verse_number", verse)
    .maybeSingle();
  return Boolean(data);
}

/** A book filter from the address bar. */
export const bookParam = (value: unknown): BookId | null => (isBookId(value) ? value : null);

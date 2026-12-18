import "server-only";
import type { BookId } from "./books";
import { dailyVerseRefs } from "./daily-verses";
import { getPassageText } from "./provider";
import { decodePassage } from "./reference";
import { activeTranslations, getTranslation, type Translation } from "./translations";
import { fromReference } from "./versification";

export type DailyVerse = {
  translation: Translation;
  book: BookId;
  chapter: number;
  verse: number;
  endVerse: number | null;
  text: string;
  /** The date it belongs to, YYYY-MM-DD in the configured time zone. */
  date: string;
};

/** The day changes at midnight in this time zone, for every visitor. */
export function dailyVerseTimeZone() {
  const zone = process.env.DAILY_VERSE_TIMEZONE?.trim() || "UTC";
  try {
    new Intl.DateTimeFormat("en", { timeZone: zone });
    return zone;
  } catch {
    return "UTC";
  }
}

export function dateIn(timeZone: string, now: Date) {
  const parts = new Intl.DateTimeFormat("en", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)!.value;
  return `${get("year")}-${get("month")}-${get("day")}`;
}

/**
 * The verse for a date: the same for everyone, every time it is asked. If a
 * passage or translation is not available, the next one is tried; null means
 * there is nothing that can be shown.
 */
export function getDailyVerse(date: string, translationId?: string): DailyVerse | null {
  const day = Math.floor(Date.parse(`${date}T00:00:00Z`) / 86_400_000);
  if (!Number.isFinite(day)) return null;
  const preferred = getTranslation(translationId);
  const candidates = [...new Set([...(preferred ? [preferred] : []), ...activeTranslations])].filter(
    (t) => t.permissions.share,
  );
  const count = dailyVerseRefs.length;
  for (let i = 0; i < count; i++) {
    const ref = decodePassage(dailyVerseRefs[(((day + i) % count) + count) % count]);
    if (!ref) continue;
    for (const translation of candidates) {
      try {
        const start = fromReference(translation.versification, ref.book, ref);
        const endVerse = ref.endVerse ? start.verse + (ref.endVerse - ref.verse) : null;
        const text = getPassageText(translation, ref.book, start.chapter, start.verse, endVerse);
        if (text) return { translation, book: ref.book, ...start, endVerse, text, date };
      } catch {
        // Source unavailable: try the next translation or passage.
      }
    }
  }
  return null;
}

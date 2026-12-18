import "server-only";
import { dailyVerseRefs } from "./daily-verses";
import { getQuotation, type Quotation } from "./quote";

/** A quotation and the date it belongs to, YYYY-MM-DD in the configured time zone. */
export type DailyVerse = Quotation & { date: string };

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
  const count = dailyVerseRefs.length;
  for (let i = 0; i < count; i++) {
    const quotation = getQuotation(dailyVerseRefs[(((day + i) % count) + count) % count], translationId);
    if (quotation) return { ...quotation, date };
  }
  return null;
}

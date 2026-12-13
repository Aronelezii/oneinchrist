"use client";

import { useFormatter, useLocale } from "next-intl";
import { useSyncExternalStore } from "react";

/** One shared clock for every timestamp on the page, ticking each minute. */
let now = Date.now();
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | null = null;

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!timer) {
    now = Date.now();
    timer = setInterval(() => {
      now = Date.now();
      for (const l of listeners) l();
    }, 60_000);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && timer) {
      clearInterval(timer);
      timer = null;
    }
  };
}

/**
 * "5 minutes ago" in the browser. The server (and the first browser render,
 * so hydration matches) shows the date in UTC instead.
 */
export function RelativeTime({ value, className }: { value: string; className?: string }) {
  const format = useFormatter();
  const locale = useLocale();
  const current = useSyncExternalStore(subscribe, () => now, () => null);
  const date = new Date(value);
  const absolute = new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" }).format(date);
  const label =
    current === null
      ? new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" }).format(date)
      : current - date.getTime() < 7 * 24 * 3600_000
        ? format.relativeTime(date, Math.max(current, date.getTime()))
        : format.dateTime(date, { dateStyle: "medium" });
  return (
    <time dateTime={value} title={current === null ? `${absolute} UTC` : format.dateTime(date, { dateStyle: "full", timeStyle: "short" })} className={className}>
      {label}
    </time>
  );
}

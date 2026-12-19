import type { PlanSummary } from "./types";

/**
 * What a reader does with the plans: which ones they started, the days they
 * finished, saved plans, reflections and reminder choices. For now it is kept
 * in the browser (components/plans/plan-store.ts). Everything here is plain
 * data and pure functions, so the same shape can be filled from the database:
 * one row per plan started, and one per day finished.
 */

/** A calendar date where the reader is, YYYY-MM-DD. */
export type LocalDate = string;

export type PlanProgress = {
  startedOn: LocalDate;
  /** Day of the plan → the date it was marked as completed. */
  completed: Record<number, LocalDate>;
};

export type ReminderFrequency = "daily" | "weekdays" | "custom";

export type ReminderSettings = {
  enabled: boolean;
  /** HH:MM, 24 hours. */
  time: string;
  frequency: ReminderFrequency;
  /** For "custom": 1 is Monday, 7 is Sunday. */
  days: number[];
  /** IANA name; null follows the device. */
  timeZone: string | null;
};

export type PlanDevice = {
  plans: Record<string, PlanProgress>;
  saved: string[];
  /** By "slug/day". */
  reflections: Record<string, string>;
  reminder: ReminderSettings;
};

export const defaultReminder: ReminderSettings = {
  enabled: false,
  time: "07:00",
  frequency: "daily",
  days: [1, 2, 3, 4, 5],
  timeZone: null,
};
export const emptyPlanDevice: PlanDevice = { plans: {}, saved: [], reflections: {}, reminder: defaultReminder };
export const planLimits = { reflection: 5000, days: 366 } as const;

/* ---- Dates ---- */

const dayNumber = (date: LocalDate) => Math.round(Date.parse(`${date}T00:00:00Z`) / 86_400_000);

export const isLocalDate = (value: unknown): value is LocalDate => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const time = Date.parse(`${value}T00:00:00Z`);
  return Number.isFinite(time) && new Date(time).toISOString().startsWith(value);
};

/** The date on the reader's own clock. */
export const localDate = (now: Date): LocalDate =>
  [
    String(now.getFullYear()).padStart(4, "0"),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");

/* ---- Reading stored data ---- */

const slugPattern = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const reflectionPattern = /^[a-z0-9]+(-[a-z0-9]+)*\/[1-9]\d{0,2}$/;
const record = (value: unknown) =>
  (typeof value === "object" && value !== null ? value : {}) as Record<string, unknown>;

export const isTimeZone = (value: unknown): value is string => {
  if (typeof value !== "string" || !value) return false;
  try {
    new Intl.DateTimeFormat("en", { timeZone: value });
    return true;
  } catch {
    return false;
  }
};

export function normalizeReminder(value: unknown): ReminderSettings {
  const { enabled, time, frequency, days, timeZone } = record(value);
  const valid = (Array.isArray(days) ? days : []).filter((d): d is number => Number.isInteger(d) && d >= 1 && d <= 7);
  return {
    enabled: enabled === true,
    time: typeof time === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(time) ? time : defaultReminder.time,
    frequency: frequency === "weekdays" || frequency === "custom" ? frequency : "daily",
    days: valid.length > 0 ? [...new Set(valid)].sort((a, b) => a - b) : defaultReminder.days,
    timeZone: isTimeZone(timeZone) ? timeZone : null,
  };
}

/** Stored data may be old or edited by hand, so only keep what is valid. */
export function normalizePlanDevice(value: unknown): PlanDevice {
  const data = record(value);
  const plans: PlanDevice["plans"] = {};
  for (const [slug, entry] of Object.entries(record(data.plans))) {
    const { startedOn, completed } = record(entry);
    if (!slugPattern.test(slug) || !isLocalDate(startedOn)) continue;
    const days: PlanProgress["completed"] = {};
    for (const [day, date] of Object.entries(record(completed))) {
      if (/^[1-9]\d{0,2}$/.test(day) && Number(day) <= planLimits.days && isLocalDate(date)) days[Number(day)] = date;
    }
    plans[slug] = { startedOn, completed: days };
  }
  const saved = (Array.isArray(data.saved) ? data.saved : []).filter(
    (s): s is string => typeof s === "string" && slugPattern.test(s),
  );
  const reflections: PlanDevice["reflections"] = {};
  for (const [key, text] of Object.entries(record(data.reflections))) {
    if (reflectionPattern.test(key) && typeof text === "string" && text.trim()) {
      reflections[key] = text.slice(0, planLimits.reflection);
    }
  }
  return { plans, saved: [...new Set(saved)], reflections, reminder: normalizeReminder(data.reminder) };
}

/* ---- Changes ---- */

const withPlan = (device: PlanDevice, slug: string, progress: PlanProgress): PlanDevice => ({
  ...device,
  plans: { ...device.plans, [slug]: progress },
});

/** Starts a plan. Nothing changes if it was already started. */
export const withStarted = (device: PlanDevice, slug: string, today: LocalDate): PlanDevice =>
  device.plans[slug] ? device : withPlan(device, slug, { startedOn: today, completed: {} });

/** Marks a day as completed today, or as not completed. Starts the plan if needed. */
export function withDay(device: PlanDevice, slug: string, day: number, done: boolean, today: LocalDate): PlanDevice {
  const plan = device.plans[slug] ?? { startedOn: today, completed: {} };
  const completed = { ...plan.completed };
  if (done) completed[day] = today;
  else delete completed[day];
  return withPlan(device, slug, { ...plan, completed });
}

/** Begins again from day 1. Reflections stay. */
export const withRestarted = (device: PlanDevice, slug: string, today: LocalDate): PlanDevice =>
  withPlan(device, slug, { startedOn: today, completed: {} });

/** Takes a plan off the reader's list, with its progress. Reflections stay. */
export function withoutPlan(device: PlanDevice, slug: string): PlanDevice {
  const plans = { ...device.plans };
  delete plans[slug];
  return { ...device, plans };
}

export const withSavedPlan = (device: PlanDevice, slug: string, on: boolean): PlanDevice => {
  const others = device.saved.filter((s) => s !== slug);
  return { ...device, saved: on ? [slug, ...others] : others };
};

export const reflectionKey = (slug: string, day: number) => `${slug}/${day}`;

/** An empty reflection removes it. */
export function withReflection(device: PlanDevice, slug: string, day: number, text: string): PlanDevice {
  const reflections = { ...device.reflections };
  const clean = text.trim().slice(0, planLimits.reflection);
  if (clean) reflections[reflectionKey(slug, day)] = clean;
  else delete reflections[reflectionKey(slug, day)];
  return { ...device, reflections };
}

/* ---- Figures ---- */

export type PlanStats = {
  total: number;
  completed: number;
  remaining: number;
  /** With at most one decimal; 100 only when every day is completed. */
  percent: number;
  /** The first day that is not completed yet; null when there is none. */
  currentDay: number | null;
  finished: boolean;
  startedOn: LocalDate | null;
  /** The last date a day was completed, once all of them are. */
  finishedOn: LocalDate | null;
  /** Dates with at least one completed day → how many. */
  dates: Map<LocalDate, number>;
  streak: number;
};

/** Days in a row with reading, up to today. Yesterday still counts: today is not over yet. */
export function readingStreak(dates: Iterable<LocalDate>, today: LocalDate | null): number {
  if (!today) return 0;
  const days = new Set([...dates].map(dayNumber));
  const last = days.has(dayNumber(today)) ? dayNumber(today) : dayNumber(today) - 1;
  let streak = 0;
  while (days.has(last - streak)) streak += 1;
  return streak;
}

const countDates = (dates: readonly LocalDate[]) => {
  const counts = new Map<LocalDate, number>();
  for (const date of dates) counts.set(date, (counts.get(date) ?? 0) + 1);
  return counts;
};

export function planStats(total: number, progress: PlanProgress | undefined, today: LocalDate | null): PlanStats {
  // A plan may have become shorter since a day was stored.
  const done = Object.entries(progress?.completed ?? {}).filter(([day]) => Number(day) <= total);
  const days = new Set(done.map(([day]) => Number(day)));
  const completed = days.size;
  const finished = total > 0 && completed === total;
  const dates = countDates(done.map(([, date]) => date));
  let currentDay: number | null = null;
  for (let day = 1; day <= total && currentDay === null; day++) if (!days.has(day)) currentDay = day;
  return {
    total,
    completed,
    remaining: total - completed,
    percent: finished ? 100 : total > 0 ? Math.min(99.9, Math.round((completed / total) * 1000) / 10) : 0,
    currentDay,
    finished,
    startedOn: progress?.startedOn ?? null,
    finishedOn: finished ? ([...dates.keys()].sort().at(-1) ?? null) : null,
    dates,
    streak: readingStreak(dates.keys(), today),
  };
}

export type HistoryEntry = { slug: string; title: string; day: number; date: LocalDate };

/** Everything for the personal dashboard, worked out from the plans and what was completed. */
export function dashboardOf(device: PlanDevice, plans: readonly PlanSummary[], today: LocalDate | null) {
  const started = plans.flatMap((plan) => {
    const progress = device.plans[plan.slug];
    if (!progress) return [];
    const stats = planStats(plan.days, progress, today);
    const lastRead = [...stats.dates.keys()].sort().at(-1) ?? progress.startedOn;
    return [{ plan, progress, stats, lastRead }];
  });
  const history: HistoryEntry[] = started
    .flatMap(({ plan, progress }) =>
      Object.entries(progress.completed)
        .filter(([day]) => Number(day) <= plan.days)
        .map(([day, date]) => ({ slug: plan.slug, title: plan.title, day: Number(day), date })),
    )
    .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug) || b.day - a.day);
  const dates = countDates(history.map((h) => h.date));
  const recentFirst = started.sort((a, b) => b.lastRead.localeCompare(a.lastRead));
  return {
    /** The plan read last comes first. */
    active: recentFirst.filter((p) => !p.stats.finished),
    finished: recentFirst.filter((p) => p.stats.finished),
    saved: device.saved.flatMap((slug) => plans.find((p) => p.slug === slug) ?? []),
    history,
    dates,
    streak: readingStreak(dates.keys(), today),
  };
}

/* ---- Calendar ---- */

/** The weeks of a month ("2026-12"), Monday first, with null outside the month. */
export function monthWeeks(month: string): (LocalDate | null)[][] {
  const [year, number] = month.split("-").map(Number);
  const length = new Date(Date.UTC(year, number, 0)).getUTCDate();
  const before = (new Date(Date.UTC(year, number - 1, 1)).getUTCDay() + 6) % 7;
  const cells: (LocalDate | null)[] = [
    ...Array<null>(before).fill(null),
    ...Array.from({ length }, (_, i) => `${month}-${String(i + 1).padStart(2, "0")}`),
  ];
  while (cells.length % 7) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));
}

export function shiftMonth(month: string, step: number) {
  const [year, number] = month.split("-").map(Number);
  return new Date(Date.UTC(year, number - 1 + step, 1)).toISOString().slice(0, 7);
}

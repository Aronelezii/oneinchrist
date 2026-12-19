"use client";

import { Check, ChevronLeft, ChevronRight } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { useState } from "react";
import { monthWeeks, planStats, shiftMonth, type LocalDate, type PlanStats } from "@/lib/plans/progress";
import type { PlanSummary } from "@/lib/plans/types";
import { cn } from "@/lib/utils";
import { PlanMenu, StartPlanButton } from "./plan-actions";
import { usePlans, useToday } from "./plan-store";

/** Dates have no time zone of their own, so they are formatted as UTC. */
export const dateValue = (date: LocalDate) => new Date(`${date}T00:00:00Z`);

export function ReadingProgressBar({ percent, label, className }: { percent: number; label: string; className?: string }) {
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={percent}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cn("h-2.5 overflow-hidden rounded-full bg-line", className)}
    >
      <div className="h-full rounded-full bg-gold transition-[width] duration-700" style={{ width: `${percent}%` }} />
    </div>
  );
}

/** Completed, remaining, current day and days in a row. */
export function ReadingFigures({ stats, className }: { stats: PlanStats; className?: string }) {
  const t = useTranslations("PlanProgress.figures");
  const figures = [
    { key: "completed", value: stats.completed },
    { key: "remaining", value: stats.remaining },
    { key: "current", value: stats.currentDay ?? "–" },
    { key: "streak", value: stats.streak },
  ] as const;
  return (
    <dl className={cn("grid grid-cols-2 gap-x-6 gap-y-4", className)}>
      {figures.map(({ key, value }) => (
        <div key={key} className="flex flex-col-reverse justify-end">
          <dt className="text-sm text-slate">{t(key)}</dt>
          <dd className="font-heading text-2xl font-bold text-navy tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

const monthButton =
  "flex size-11 items-center justify-center rounded-full text-navy transition-colors hover:bg-navy/5 disabled:opacity-30";

/** The dates on which a reading was completed, a month at a time. */
export function ReadingCalendar({ dates, className }: { dates: Map<LocalDate, number>; className?: string }) {
  const t = useTranslations("PlanProgress.calendar");
  const format = useFormatter();
  const today = useToday();
  const [chosen, setChosen] = useState<string | null>(null);
  const month = chosen ?? today?.slice(0, 7);
  // Today is only known in the browser.
  if (!today || !month) return <div aria-hidden="true" className={cn("min-h-80", className)} />;
  const first = [...dates.keys()].sort()[0]?.slice(0, 7) ?? month;
  const read = [...dates.keys()].filter((d) => d.startsWith(month)).length;
  const title = format.dateTime(dateValue(`${month}-01`), { month: "long", year: "numeric", timeZone: "UTC" });
  // 5 January 2026 is a Monday.
  const weekdays = Array.from({ length: 7 }, (_, i) => dateValue(`2026-01-${String(5 + i).padStart(2, "0")}`));
  return (
    <div className={className}>
      <div className="flex items-center justify-between">
        <button type="button" className={monthButton} aria-label={t("previous")} disabled={month <= first} onClick={() => setChosen(shiftMonth(month, -1))}>
          <ChevronLeft aria-hidden="true" className="size-5" />
        </button>
        <p aria-live="polite" className="font-heading font-bold text-navy">
          {title}
        </p>
        <button type="button" className={monthButton} aria-label={t("next")} disabled={month >= today.slice(0, 7)} onClick={() => setChosen(shiftMonth(month, 1))}>
          <ChevronRight aria-hidden="true" className="size-5" />
        </button>
      </div>
      <table className="mt-2 w-full table-fixed text-center">
        <caption className="sr-only">{t("caption", { month: title, count: read })}</caption>
        <thead>
          <tr>
            {weekdays.map((day) => (
              <th key={day.getTime()} scope="col" abbr={format.dateTime(day, { weekday: "long", timeZone: "UTC" })} className="pb-1.5 text-xs font-semibold text-slate">
                {format.dateTime(day, { weekday: "narrow", timeZone: "UTC" })}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {monthWeeks(month).map((week, i) => (
            <tr key={i}>
              {week.map((date, j) => {
                const count = date ? (dates.get(date) ?? 0) : 0;
                return (
                  <td key={j} className="p-0.5">
                    {date && (
                      <span
                        aria-current={date === today ? "date" : undefined}
                        className={cn(
                          "mx-auto flex size-9 flex-col items-center justify-center rounded-full text-sm tabular-nums",
                          count > 0 ? "bg-gold-soft font-bold text-navy" : date > today ? "text-slate/60" : "text-ink",
                          date === today && "ring-2 ring-navy",
                        )}
                      >
                        {Number(date.slice(8))}
                        {count > 0 && <Check aria-hidden="true" className="-mt-0.5 size-2.5" strokeWidth={4} />}
                        {count > 0 && <span className="sr-only">{t("read", { count })}</span>}
                      </span>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-3 text-sm text-slate">{t("summary", { count: read })}</p>
    </div>
  );
}

/** A reader's progress beside a plan, or an invitation to begin. */
export function ReadingProgressCard({ plan }: { plan: PlanSummary }) {
  const t = useTranslations("PlanProgress.card");
  const format = useFormatter();
  const progress = usePlans().plans[plan.slug];
  const stats = planStats(plan.days, progress, useToday());
  return (
    <section aria-labelledby="your-progress" className="rounded-2xl border border-line bg-white p-6 shadow-soft">
      <div className="flex items-center justify-between gap-3">
        <h2 id="your-progress" className="text-xl font-bold text-navy">
          {t("title")}
        </h2>
        {progress && <PlanMenu plan={plan} />}
      </div>
      {stats.startedOn ? (
        <>
          <p className="mt-1 text-sm text-slate">
            {t("started", { date: format.dateTime(dateValue(stats.startedOn), { dateStyle: "long", timeZone: "UTC" }) })}
          </p>
          <div className="mt-5 flex items-center gap-4">
            <ReadingProgressBar percent={stats.percent} label={t("title")} className="flex-1" />
            <span className="font-heading font-bold text-navy tabular-nums">{t("percent", { percent: stats.percent })}</span>
          </div>
          <ReadingFigures stats={stats} className="mt-6" />
          <div className="mt-6 border-t border-line pt-4">
            <ReadingCalendar dates={stats.dates} />
          </div>
        </>
      ) : (
        <p className="mt-2 leading-7 text-slate">{t("notStarted")}</p>
      )}
      <StartPlanButton plan={plan} className="mt-5 w-full" />
      <p className="mt-4 text-sm leading-6 text-slate">{t("onDevice")}</p>
    </section>
  );
}

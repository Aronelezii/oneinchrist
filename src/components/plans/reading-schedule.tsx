"use client";

import { Check, ChevronDown } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { planDayPath } from "@/lib/plans/paths";
import { planStats } from "@/lib/plans/progress";
import type { PlanSummary } from "@/lib/plans/types";
import { cn } from "@/lib/utils";
import { usePlans } from "./plan-store";

/** One day of a schedule, with the passages already written out. */
export type ScheduledDay = { day: number; title: string | null; passages: string; minutes: number };

/** A day as a link to its reading page. */
export function DailyReadingCard({
  slug,
  reading,
  done = false,
  current = false,
}: {
  slug: string;
  reading: ScheduledDay;
  done?: boolean;
  /** The next day to read. */
  current?: boolean;
}) {
  const t = useTranslations("PlanProgress.schedule");
  return (
    <Link
      href={planDayPath(slug, reading.day)}
      className={cn(
        "flex h-full items-center gap-4 rounded-xl border border-line bg-white px-4 py-3 transition-colors hover:border-navy/30",
        current && "border-gold bg-gold-soft/30",
      )}
    >
      <span
        className={cn(
          "flex size-10 shrink-0 items-center justify-center rounded-full font-heading text-sm font-bold tabular-nums",
          done ? "bg-success text-white" : current ? "bg-navy text-white" : "bg-canvas text-navy",
        )}
      >
        <span className="sr-only">{t("day")} </span>
        {done ? (
          <>
            <Check aria-hidden="true" className="size-4.5" strokeWidth={3} />
            <span className="sr-only">
              {reading.day} ({t("done")})
            </span>
          </>
        ) : (
          String(reading.day).padStart(2, "0")
        )}
      </span>
      <span className="min-w-0 flex-1">
        {reading.title && <span className="block text-sm text-slate">{reading.title}</span>}
        <span className="block font-heading font-semibold text-navy">{reading.passages}</span>
      </span>
      <span className="shrink-0 text-right text-sm text-slate">
        {current && <span className="block font-heading font-semibold text-navy">{t("next")}</span>}
        {t("minutes", { minutes: reading.minutes })}
      </span>
    </Link>
  );
}

const partSize = 30;

/** Every day of a plan. Long plans are folded into parts of 30 days. */
export function ReadingSchedule({ plan, days }: { plan: PlanSummary; days: ScheduledDay[] }) {
  const t = useTranslations("PlanProgress.schedule");
  const progress = usePlans().plans[plan.slug];
  const { currentDay } = planStats(plan.days, progress, null);
  const next = progress ? currentDay : null;
  const list = (part: ScheduledDay[]) => (
    <ol className="grid gap-2.5 xl:grid-cols-2">
      {part.map((reading) => (
        <li key={reading.day}>
          <DailyReadingCard
            slug={plan.slug}
            reading={reading}
            done={progress?.completed[reading.day] !== undefined}
            current={reading.day === next}
          />
        </li>
      ))}
    </ol>
  );
  if (days.length <= partSize + 1) return list(days);
  const parts = Array.from({ length: Math.ceil(days.length / partSize) }, (_, i) => days.slice(i * partSize, (i + 1) * partSize));
  const open = Math.floor(((next ?? 1) - 1) / partSize);
  return (
    <div className="space-y-3">
      {parts.map((part, i) => {
        const done = part.filter((d) => progress?.completed[d.day] !== undefined).length;
        return (
          // The key opens the right part once the stored progress is known.
          <details key={`${i}-${i === open}`} open={i === open} className="group rounded-2xl border border-line bg-canvas">
            <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 rounded-2xl px-5 font-heading font-bold text-navy [&::-webkit-details-marker]:hidden">
              <span className="flex-1">{t("part", { from: part[0].day, to: part[part.length - 1].day })}</span>
              {done > 0 && <span className="text-sm font-semibold text-slate">{t("partDone", { done, total: part.length })}</span>}
              <ChevronDown aria-hidden="true" className="size-5 text-slate transition-transform group-open:rotate-180" />
            </summary>
            <div className="px-3 pb-3">{list(part)}</div>
          </details>
        );
      })}
    </div>
  );
}

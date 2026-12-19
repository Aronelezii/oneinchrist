"use client";

import { BookMarked, X } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { useState } from "react";
import { ButtonLink } from "@/components/shared/button-link";
import { EmptyState } from "@/components/social/empty-state";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { planDayPath, planPath, planRoutes } from "@/lib/plans/paths";
import { dashboardOf, withSavedPlan, type HistoryEntry, type PlanStats } from "@/lib/plans/progress";
import type { PlanSummary } from "@/lib/plans/types";
import { cn } from "@/lib/utils";
import { PlanMenu, StartPlanButton } from "./plan-actions";
import { updatePlans, usePlans, useToday } from "./plan-store";
import { dateValue, ReadingCalendar, ReadingProgressBar } from "./reading-progress";

const panel = "rounded-2xl border border-line bg-white p-6 shadow-soft sm:p-7";
const heading = "text-xl font-bold text-navy";

function useDashboard(plans: PlanSummary[]) {
  const today = useToday();
  return { ...dashboardOf(usePlans(), plans, today), ready: today !== null };
}

/** A plan being read: its progress, and the way back to it. */
export function ActivePlanCard({ plan, stats, menu = true }: { plan: PlanSummary; stats: PlanStats; menu?: boolean }) {
  const t = useTranslations("PlanProgress.dashboard");
  const tCard = useTranslations("PlanProgress.card");
  return (
    <article className={panel}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-lg leading-snug font-bold text-navy">
            <Link href={planPath(plan.slug)} className="hover:underline">
              {plan.title}
            </Link>
          </h3>
          {stats.currentDay && <p className="mt-1 text-slate">{t("currentDay", { day: stats.currentDay, total: stats.total })}</p>}
        </div>
        {menu && <PlanMenu plan={plan} />}
      </div>
      <div className="mt-5 flex items-center gap-4">
        <ReadingProgressBar percent={stats.percent} label={t("progressOf", { title: plan.title })} className="flex-1" />
        <span className="font-heading text-sm font-bold text-navy tabular-nums">{tCard("percent", { percent: stats.percent })}</span>
      </div>
      <p className="mt-2 text-sm text-slate">{t("doneAndLeft", { completed: stats.completed, remaining: stats.remaining })}</p>
      <StartPlanButton plan={plan} named className="mt-5" />
    </article>
  );
}

function History({ entries }: { entries: HistoryEntry[] }) {
  const t = useTranslations("PlanProgress.dashboard");
  const format = useFormatter();
  const [all, setAll] = useState(false);
  if (entries.length === 0) return <p className="mt-2 leading-7 text-slate">{t("historyEmpty")}</p>;
  return (
    <>
      <ul className="mt-3 divide-y divide-line">
        {entries.slice(0, all ? undefined : 8).map((entry) => (
          <li key={`${entry.slug}/${entry.day}`} className="flex items-center justify-between gap-4 py-2.5">
            <Link href={planDayPath(entry.slug, entry.day)} className="min-w-0 font-heading font-semibold text-navy hover:underline">
              {t("historyEntry", { title: entry.title, day: entry.day })}
            </Link>
            <time dateTime={entry.date} className="shrink-0 text-sm text-slate">
              {format.dateTime(dateValue(entry.date), { dateStyle: "medium", timeZone: "UTC" })}
            </time>
          </li>
        ))}
      </ul>
      {!all && entries.length > 8 && (
        <Button type="button" variant="outline" className="mt-3" onClick={() => setAll(true)}>
          {t("historyAll", { count: entries.length })}
        </Button>
      )}
    </>
  );
}

/**
 * A reader's plans: active, completed and saved, with history and figures.
 * It works for anyone, from what this browser keeps. When plans move into
 * accounts, only plan-store.ts changes.
 */
export function ReadingPlanDashboard({ plans }: { plans: PlanSummary[] }) {
  const t = useTranslations("PlanProgress.dashboard");
  const format = useFormatter();
  const { active, finished, saved, history, dates, streak, ready } = useDashboard(plans);
  if (!ready) return <div aria-hidden="true" className="min-h-96 animate-pulse rounded-2xl bg-white motion-reduce:animate-none" />;
  const figures = [
    { key: "readings", value: history.length },
    { key: "dates", value: dates.size },
    { key: "streak", value: streak },
    { key: "plans", value: finished.length },
  ] as const;
  return (
    <div className="space-y-10">
      <section aria-labelledby="active-plans">
        <h2 id="active-plans" className={heading}>
          {t("active")}
        </h2>
        {active.length > 0 ? (
          <ul className="mt-4 grid gap-5 md:grid-cols-2">
            {active.map(({ plan, stats }) => (
              <li key={plan.slug}>
                <ActivePlanCard plan={plan} stats={stats} />
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            icon={BookMarked}
            title={t("activeEmptyTitle")}
            className="mt-4"
            action={
              <ButtonLink href={planRoutes.home} size="default" arrow>
                {t("find")}
              </ButtonLink>
            }
          >
            {t("activeEmptyText")}
          </EmptyState>
        )}
      </section>

      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-5">
          <section aria-labelledby="reading-figures" className={panel}>
            <h2 id="reading-figures" className={heading}>
              {t("figures")}
            </h2>
            <dl className="mt-5 grid grid-cols-2 gap-6 sm:grid-cols-4">
              {figures.map(({ key, value }) => (
                <div key={key} className="flex flex-col-reverse justify-end">
                  <dt className="text-sm text-slate">{t(`figure.${key}`)}</dt>
                  <dd className="font-heading text-3xl font-bold text-navy tabular-nums">{value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-5 text-sm leading-6 text-slate">{t("figuresNote")}</p>
          </section>
          <section aria-labelledby="reading-history" className={panel}>
            <h2 id="reading-history" className={heading}>
              {t("history")}
            </h2>
            <History entries={history} />
          </section>
        </div>
        <section aria-labelledby="reading-calendar" className={cn(panel, "h-fit")}>
          <h2 id="reading-calendar" className={cn(heading, "mb-3")}>
            {t("calendar")}
          </h2>
          <ReadingCalendar dates={dates} />
        </section>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <section aria-labelledby="completed-plans" className={panel}>
          <h2 id="completed-plans" className={heading}>
            {t("completed")}
          </h2>
          {finished.length === 0 ? (
            <p className="mt-2 leading-7 text-slate">{t("completedEmpty")}</p>
          ) : (
            <ul className="mt-3 divide-y divide-line">
              {finished.map(({ plan, stats }) => (
                <li key={plan.slug} className="flex items-center gap-3 py-2">
                  <Link href={planPath(plan.slug)} className="min-w-0 flex-1 font-heading font-semibold text-navy hover:underline">
                    {plan.title}
                    {stats.finishedOn && (
                      <span className="block text-sm font-normal text-slate">
                        {t("completedOn", { date: format.dateTime(dateValue(stats.finishedOn), { dateStyle: "long", timeZone: "UTC" }) })}
                      </span>
                    )}
                  </Link>
                  <PlanMenu plan={plan} />
                </li>
              ))}
            </ul>
          )}
        </section>
        <section aria-labelledby="saved-plans" className={panel}>
          <h2 id="saved-plans" className={heading}>
            {t("saved")}
          </h2>
          {saved.length === 0 ? (
            <p className="mt-2 leading-7 text-slate">{t("savedEmpty")}</p>
          ) : (
            <ul className="mt-3 divide-y divide-line">
              {saved.map((plan) => (
                <li key={plan.slug} className="flex items-center gap-3 py-2">
                  <Link href={planPath(plan.slug)} className="min-w-0 flex-1 font-heading font-semibold text-navy hover:underline">
                    {plan.title}
                    <span className="block text-sm font-normal text-slate">{t("days", { count: plan.days })}</span>
                  </Link>
                  <button
                    type="button"
                    aria-label={t("unsave", { title: plan.title })}
                    onClick={() => updatePlans((device) => withSavedPlan(device, plan.slug, false))}
                    className="flex size-11 shrink-0 items-center justify-center rounded-full text-slate transition-colors hover:bg-navy/5 hover:text-navy"
                  >
                    <X aria-hidden="true" className="size-4.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

/** The plan read last, with a link to all of them. Nothing until a plan is started. */
export function ContinuePlan({ plans, className, fallback = null }: { plans: PlanSummary[]; className?: string; fallback?: React.ReactNode }) {
  const t = useTranslations("PlanProgress.dashboard");
  const { active, finished, saved } = useDashboard(plans);
  if (active.length + finished.length + saved.length === 0) return fallback;
  return (
    <section aria-labelledby="continue-plan" className={className}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <h2 id="continue-plan" className={heading}>
          {t("yours")}
        </h2>
        <Link href={planRoutes.dashboard} className="inline-flex min-h-11 items-center font-heading text-sm font-semibold text-blue underline underline-offset-4">
          {t("open")}
        </Link>
      </div>
      {active.length > 0 ? (
        <ul className="grid gap-5 md:grid-cols-2">
          {active.slice(0, 2).map(({ plan, stats }) => (
            <li key={plan.slug}>
              <ActivePlanCard plan={plan} stats={stats} menu={false} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="leading-7 text-slate">{t("noneActive")}</p>
      )}
    </section>
  );
}

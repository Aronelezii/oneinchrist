"use client";

import { AArrowDown, AArrowUp, Check } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef, useState } from "react";
import { textScales } from "@/components/content/reading-area";
import { updateDevice, useReadingDevice } from "@/components/content/reading-store";
import { ButtonLink } from "@/components/shared/button-link";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Link } from "@/i18n/navigation";
import { deviceLimits } from "@/lib/content/device";
import { planDayPath, planPath } from "@/lib/plans/paths";
import { planLimits, planStats, reflectionKey, withDay, withReflection } from "@/lib/plans/progress";
import type { PlanSummary } from "@/lib/plans/types";
import { updatePlans, usePlans } from "./plan-store";
import { ReadingCompletionScreen } from "./reading-completion-screen";
import { ReadingProgressBar } from "./reading-progress";

const sizeButton =
  "flex size-11 items-center justify-center rounded-full text-navy transition-colors hover:bg-navy/5 disabled:opacity-35";

/**
 * The quiet bar above a day's reading: the plan, how far the reader is, and
 * the text size, which is shared with devotionals and articles.
 */
export function DailyReadingFrame({ plan, day, children }: { plan: PlanSummary; day: number; children: React.ReactNode }) {
  const t = useTranslations("PlanProgress.daily");
  const tTools = useTranslations("Reading.tools");
  const { textSize } = useReadingDevice();
  const stats = planStats(plan.days, usePlans().plans[plan.slug], null);
  const resize = (step: number) =>
    updateDevice((d) => ({ ...d, textSize: Math.min(deviceLimits.maxTextSize, Math.max(0, d.textSize + step)) }));
  return (
    <div style={{ "--reading-scale": textScales[textSize] } as React.CSSProperties}>
      <div className="sticky top-18 z-30 border-b border-line bg-white/95 backdrop-blur-sm print:hidden">
        <div className="mx-auto flex h-14 max-w-3xl items-center gap-4 px-5 sm:px-8">
          <div className="min-w-0 flex-1">
            <p className="flex items-baseline justify-between gap-4 text-sm">
              <Link href={planPath(plan.slug)} className="truncate font-heading font-semibold text-navy hover:underline">
                {plan.title}
              </Link>
              <span className="shrink-0 text-slate tabular-nums">{t("dayOf", { day, total: plan.days })}</span>
            </p>
            <ReadingProgressBar percent={stats.percent} label={t("progress")} className="mt-1.5 h-1.5" />
          </div>
          <div role="group" aria-label={t("textSize")} className="flex shrink-0">
            <button type="button" className={sizeButton} aria-label={tTools("smaller")} disabled={textSize === 0} onClick={() => resize(-1)}>
              <AArrowDown aria-hidden="true" className="size-5" />
            </button>
            <button type="button" className={sizeButton} aria-label={tTools("larger")} disabled={textSize === deviceLimits.maxTextSize} onClick={() => resize(1)}>
              <AArrowUp aria-hidden="true" className="size-5" />
            </button>
          </div>
        </div>
      </div>
      {children}
    </div>
  );
}

/** A personal reflection on one day's reading, kept in this browser only. */
export function ReadingReflection({ plan, day }: { plan: PlanSummary; day: number }) {
  const t = useTranslations("PlanProgress.reflection");
  const text = usePlans().reflections[reflectionKey(plan.slug, day)] ?? "";
  /** Null while the text is the same as what is kept. */
  const [draft, setDraft] = useState<string | null>(null);
  const [status, setStatus] = useState<"saved" | "deleted" | "notStored" | null>(null);
  const keep = (value: string) => {
    const stored = updatePlans((device) => withReflection(device, plan.slug, day, value));
    setDraft(null);
    setStatus(!value.trim() ? "deleted" : stored ? "saved" : "notStored");
  };
  return (
    <section aria-labelledby="reflection-title">
      <h2 id="reflection-title" className="text-xl font-bold text-navy">
        {t("title")}
      </h2>
      <p id="reflection-about" className="mt-1.5 leading-7 text-slate">
        {t("about")}
      </p>
      <form
        className="mt-4"
        onSubmit={(event) => {
          event.preventDefault();
          keep(draft ?? text);
        }}
      >
        <label htmlFor="reflection" className="sr-only">
          {t("label")}
        </label>
        <Textarea
          id="reflection"
          value={draft ?? text}
          maxLength={planLimits.reflection}
          aria-describedby="reflection-about"
          placeholder={t("placeholder")}
          onChange={(event) => {
            setDraft(event.target.value);
            setStatus(null);
          }}
          className="min-h-36 rounded-xl bg-white px-4 py-3 leading-7 md:text-base"
        />
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <Button type="submit" variant="outline" disabled={draft === null || draft.trim() === text}>
            {t("save")}
          </Button>
          {text && (
            <Button type="button" variant="ghost" onClick={() => keep("")}>
              {t("delete")}
            </Button>
          )}
          <p role="status" className="text-sm text-slate">
            {status && t(status)}
          </p>
        </div>
      </form>
    </section>
  );
}

/** Marks a day as completed, and shows the way on. The last day leads to the completion screen. */
export function CompleteDay({
  plan,
  day,
  coverage,
  recommended,
}: {
  plan: PlanSummary;
  day: number;
  coverage: React.ReactNode;
  recommended?: React.ReactNode;
}) {
  const t = useTranslations("PlanProgress.daily");
  const progress = usePlans().plans[plan.slug];
  const [notStored, setNotStored] = useState(false);
  const stats = planStats(plan.days, progress, null);
  const done = progress?.completed[day] !== undefined;
  const title = useRef<HTMLHeadingElement>(null);
  const mark = (on: boolean) => {
    setNotStored(!updatePlans((device, today) => withDay(device, plan.slug, day, on, today)));
    // The pressed button goes away, so keyboard users continue from the heading.
    title.current?.focus({ preventScroll: true });
  };
  return (
    <>
      <section aria-labelledby="complete-title" className="rounded-2xl border border-line bg-white p-6 text-center shadow-soft sm:p-8">
        <h2 ref={title} id="complete-title" tabIndex={-1} role="status" className="text-xl font-bold text-navy outline-none">
          {done ? t("completed", { day }) : t("ready")}
        </h2>
        <p className="mt-2 leading-7 text-slate">
          {!done
            ? t("readyText")
            : t(stats.finished ? "completedAll" : "completedText", { completed: stats.completed, total: stats.total })}
        </p>
        {notStored && <p className="mt-2 text-sm text-destructive">{t("notStored")}</p>}
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          {done ? (
            <>
              {stats.currentDay && (
                <ButtonLink href={planDayPath(plan.slug, stats.currentDay)} size="default" arrow>
                  {t("goTo", { day: stats.currentDay })}
                </ButtonLink>
              )}
              <Button type="button" variant="ghost" onClick={() => mark(false)}>
                {t("undo")}
              </Button>
            </>
          ) : (
            <Button type="button" onClick={() => mark(true)} className="h-12 px-7">
              <Check aria-hidden="true" />
              {t("complete")}
            </Button>
          )}
        </div>
      </section>
      {stats.finished && (
        <div className="mt-8">
          <ReadingCompletionScreen plan={plan} coverage={coverage} recommended={recommended} />
        </div>
      )}
    </>
  );
}

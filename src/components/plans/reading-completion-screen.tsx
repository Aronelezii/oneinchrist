"use client";

import { Share2 } from "lucide-react";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { sharePage } from "@/components/content/reading-area";
import { Button } from "@/components/ui/button";
import { getPathname } from "@/i18n/navigation";
import { planPath } from "@/lib/plans/paths";
import { planStats } from "@/lib/plans/progress";
import type { PlanSummary } from "@/lib/plans/types";
import { dateValue } from "./reading-progress";
import { usePlans, useToday } from "./plan-store";

/**
 * Shown once every day of a plan is completed, and nothing before that. It
 * thanks and encourages; it does not compare readers or push them on.
 */
export function ReadingCompletionScreen({
  plan,
  coverage,
  recommended,
  headingLevel = 2,
}: {
  plan: PlanSummary;
  /** What the plan read: "27 books". */
  coverage: React.ReactNode;
  /** What to read next. */
  recommended?: React.ReactNode;
  headingLevel?: 1 | 2;
}) {
  const t = useTranslations("PlanProgress.completion");
  const format = useFormatter();
  const locale = useLocale();
  const [shared, setShared] = useState<"copied" | "failed" | null>(null);
  const stats = planStats(plan.days, usePlans().plans[plan.slug], useToday());
  if (!stats.finished || !stats.finishedOn) return null;
  const date = (value: string) => format.dateTime(dateValue(value), { dateStyle: "long", timeZone: "UTC" });
  const Heading = `h${headingLevel}` as const;
  const facts = [
    { key: "days", value: String(stats.completed) },
    { key: "finishedOn", value: date(stats.finishedOn) },
    { key: "startedOn", value: date(stats.startedOn ?? stats.finishedOn) },
    { key: "dates", value: String(stats.dates.size) },
    { key: "coverage", value: coverage },
  ] as const;
  return (
    <section aria-labelledby="plan-completed" className="overflow-hidden rounded-2xl bg-navy-deep text-white">
      <div className="px-6 py-12 text-center sm:px-12 sm:py-16">
        <p className="font-heading text-sm font-semibold text-gold">{plan.title}</p>
        <Heading id="plan-completed" className="mt-3 font-serif text-4xl font-semibold tracking-normal sm:text-5xl">
          {t("title")}
        </Heading>
        <p className="mx-auto mt-5 max-w-xl text-lg leading-8 text-white/80">{t("text")}</p>
        <dl className="mx-auto mt-10 flex max-w-3xl flex-wrap justify-center gap-x-10 gap-y-6">
          {facts.map(({ key, value }) => (
            <div key={key} className="flex flex-col-reverse justify-end">
              <dt className="text-sm text-white/65">{t(`facts.${key}`)}</dt>
              <dd className="font-heading text-xl font-bold">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-10 flex flex-col items-center gap-3">
          <Button
            type="button"
            variant="gold"
            onClick={async () => {
              const address = `${window.location.origin}${getPathname({ href: planPath(plan.slug), locale })}`;
              setShared(await sharePage(t("shareText", { title: plan.title }), address));
            }}
          >
            <Share2 aria-hidden="true" />
            {t("share")}
          </Button>
          <p role="status" className="min-h-6 text-sm text-white/70">
            {shared ? t(shared) : t("shareNote")}
          </p>
        </div>
      </div>
      {recommended && (
        <div className="bg-canvas px-5 py-10 text-ink sm:px-10">
          <h3 className="text-2xl font-bold text-navy">{t("next")}</h3>
          <p className="mt-1 mb-6 text-slate">{t("nextText")}</p>
          {recommended}
        </div>
      )}
    </section>
  );
}

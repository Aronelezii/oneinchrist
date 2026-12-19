import { BookOpen, CalendarDays, Clock, ListChecks, Signal, type LucideIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { SampleBadge } from "@/components/content/content-meta";
import { Photo } from "@/components/shared/photo";
import { Link } from "@/i18n/navigation";
import { bookLabel } from "@/lib/bible/labels";
import { averageMinutes, coverageOf } from "@/lib/plans/passages";
import { planPath } from "@/lib/plans/paths";
import { summaryOf, type ReadingPlan } from "@/lib/plans/types";
import { cn } from "@/lib/utils";
import { StartPlanButton } from "./plan-actions";

/** What a plan reads, in a few words: "Whole Bible", "Romans", "12 books". */
export function useCoverageLabel() {
  const t = useTranslations("Plans.coverage");
  const tBooks = useTranslations("BibleBooks");
  return (plan: ReadingPlan) => {
    const coverage = coverageOf(plan);
    if (coverage.kind === "books") return coverage.books.map((id) => bookLabel(tBooks, id)).join(", ");
    return coverage.kind === "count" ? t("count", { count: coverage.count }) : t(coverage.kind);
  };
}

/** Duration, daily readings, difficulty and Bible coverage. */
export function PlanFacts({ plan, className }: { plan: ReadingPlan; className?: string }) {
  const t = useTranslations("Plans.facts");
  const coverage = useCoverageLabel();
  const facts: { key: string; icon: LucideIcon; text: string }[] = [
    { key: "duration", icon: CalendarDays, text: t("duration", { count: plan.days.length }) },
    { key: "readings", icon: ListChecks, text: t("readings", { count: plan.days.length }) },
    { key: "minutes", icon: Clock, text: t("minutes", { minutes: averageMinutes(plan) }) },
    { key: "difficulty", icon: Signal, text: t(`difficulty.${plan.difficulty}`) },
    { key: "coverage", icon: BookOpen, text: coverage(plan) },
  ];
  return (
    <ul className={cn("flex flex-wrap gap-x-4 gap-y-2 text-sm text-slate", className)}>
      {facts.map(({ key, icon: Icon, text }) => (
        <li key={key} className="inline-flex items-center gap-1.5">
          <Icon aria-hidden="true" className="size-3.5 shrink-0" />
          {text}
        </li>
      ))}
    </ul>
  );
}

/** The title's link covers the whole card; the button sits above it. */
const coverLink = "after:absolute after:inset-0 after:rounded-2xl hover:text-blue";

export function ReadingPlanCard({ plan, headingLevel = 3 }: { plan: ReadingPlan; headingLevel?: 2 | 3 | 4 }) {
  const t = useTranslations("Plans");
  const Heading = `h${headingLevel}` as const;
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-soft transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-lift">
      <div className="relative">
        <Photo
          id={plan.cover.photo}
          decorative
          sizes="(min-width: 1024px) 400px, (min-width: 640px) 46vw, 92vw"
          className="aspect-[3/2]"
          imageClassName="transition-transform duration-500 group-hover:scale-[1.03]"
        />
        {plan.status === "demo" && <SampleBadge className="absolute top-3 left-3" />}
      </div>
      <div className="flex flex-1 flex-col p-6">
        <p className="font-heading text-sm font-semibold text-blue">{t(`experience.${plan.experience}`)}</p>
        <Heading className="mt-2 text-xl leading-snug font-bold text-navy">
          <Link href={planPath(plan.slug)} className={coverLink}>
            {plan.title}
          </Link>
        </Heading>
        <p className="mt-2 text-[0.95rem] leading-7 text-slate">{plan.summary}</p>
        <div className="mt-auto pt-5">
          <PlanFacts plan={plan} />
          <StartPlanButton plan={summaryOf(plan)} variant="outline" named className="relative z-10 mt-5" />
        </div>
      </div>
    </article>
  );
}

export function ReadingPlanGrid({ plans, headingLevel }: { plans: ReadingPlan[]; headingLevel?: 2 | 3 | 4 }) {
  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {plans.map((plan) => (
        <li key={plan.slug}>
          <ReadingPlanCard plan={plan} headingLevel={headingLevel} />
        </li>
      ))}
    </ul>
  );
}

/** A short list of plans under a heading, with a link to the rest of a category. */
export function ReadingPlanShelf({
  id,
  title,
  description,
  plans,
  more,
}: {
  id: string;
  title: string;
  description: string;
  plans: ReadingPlan[];
  more?: { href: string; label: string };
}) {
  const t = useTranslations("Plans.facts");
  const coverage = useCoverageLabel();
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-24">
      <h3 id={`${id}-title`} className="text-xl font-bold text-navy">
        {title}
      </h3>
      <p className="mt-1 leading-7 text-slate">{description}</p>
      <ul className="mt-3">
        {plans.map((plan) => (
          <li key={plan.slug} className="relative flex items-center gap-4 border-t border-line py-3.5">
            <Photo id={plan.cover.photo} decorative sizes="72px" className="size-16 shrink-0 rounded-xl" />
            <div className="min-w-0 flex-1">
              <h4 className="leading-snug font-bold text-navy">
                <Link href={planPath(plan.slug)} className="after:absolute after:inset-0 hover:text-blue">
                  {plan.title}
                </Link>
              </h4>
              <p className="mt-0.5 text-sm text-slate">
                {[t("duration", { count: plan.days.length }), t("minutes", { minutes: averageMinutes(plan) }), coverage(plan)].join(" · ")}
              </p>
            </div>
          </li>
        ))}
      </ul>
      {more && (
        <Link href={more.href} className="mt-1 inline-flex min-h-11 items-center font-heading text-sm font-semibold text-blue underline underline-offset-4">
          {more.label}
        </Link>
      )}
    </section>
  );
}

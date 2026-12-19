import { BookOpen, ChevronLeft, ChevronRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { referenceLabel } from "@/lib/bible/labels";
import { passagePath } from "@/lib/bible/reference";
import { defaultTranslationId } from "@/lib/bible/translations";
import { chaptersOf, dayLabel, dayMinutes, passageCode, passageLabel } from "@/lib/plans/passages";
import { planDayPath, planPath } from "@/lib/plans/paths";
import { getRecommendedPlans } from "@/lib/plans/repository";
import { summaryOf, type PlanPassage, type ReadingDay, type ReadingPlan } from "@/lib/plans/types";
import { CompleteDay, DailyReadingFrame, ReadingReflection } from "./daily-reading-controls";
import { ReadingPlanGrid } from "./plan-card";
import { PlanCoverage } from "./plan-coverage";

/** The day's own questions, then general ones in turn, so that there are always at least two. */
function questionsFor(plan: ReadingPlan, { day, questions }: ReadingDay) {
  const general = questions.length > 0 ? 1 : 2;
  return [
    ...questions,
    ...Array.from({ length: Math.min(general, plan.questions.length) }, (_, i) => plan.questions[((day - 1) * general + i) % plan.questions.length]),
  ];
}

const openLink =
  "inline-flex min-h-11 items-center gap-2 rounded-full bg-navy px-5 font-heading text-sm font-semibold text-white transition-colors hover:bg-navy-deep";

/** A passage with a link into the Bible reader for each of its chapters. */
async function PassageLinks({ passage }: { passage: PlanPassage }) {
  const [t, tBooks] = await Promise.all([getTranslations("Plans.daily"), getTranslations("BibleBooks")]);
  const chapters = chaptersOf(passage);
  return (
    <li className="py-5">
      <p className="reading-scripture-lg font-serif font-semibold text-navy">{passageLabel(tBooks, passage)}</p>
      <ul className="mt-3 flex flex-wrap gap-2">
        {chapters.map((chapter) => (
          <li key={chapter}>
            <Link href={passagePath(defaultTranslationId, passage.book, chapter, passage.verse)} className={openLink}>
              <BookOpen aria-hidden="true" className="size-4" />
              {chapters.length === 1 ? t("open") : referenceLabel(tBooks, passage.book, chapter)}
              {chapters.length === 1 && <span className="sr-only">: {passageLabel(tBooks, passage)}</span>}
            </Link>
          </li>
        ))}
      </ul>
    </li>
  );
}

const stepLink =
  "group flex min-h-16 flex-1 items-center gap-3 rounded-2xl border border-line bg-white px-4 py-3 transition-colors hover:border-navy/30";

/** One day of a plan: what to read, what to think about, and a place to write. */
export async function DailyReadingPage({ plan, reading }: { plan: ReadingPlan; reading: ReadingDay }) {
  const [t, tBooks, recommended] = await Promise.all([
    getTranslations("Plans.daily"),
    getTranslations("BibleBooks"),
    getRecommendedPlans(plan, 2),
  ]);
  const summary = summaryOf(plan);
  const previous = plan.days[reading.day - 2];
  const next = plan.days[reading.day];
  const label = dayLabel(tBooks, reading);
  return (
    <DailyReadingFrame plan={summary} day={reading.day}>
      <div lang={plan.language} className="bg-canvas pb-20">
        <article className="mx-auto max-w-3xl px-5 sm:px-8">
          <header className="pt-12 pb-10 text-center sm:pt-16">
            <p className="font-heading font-semibold text-blue">{t("day", { day: reading.day })}</p>
            <h1 className="mt-3 font-serif text-4xl leading-[1.15] font-semibold tracking-normal text-navy sm:text-5xl">
              {reading.title ?? label}
            </h1>
            {reading.title && <p className="mt-4 font-serif text-xl text-slate">{label}</p>}
            <p className="mt-4 text-slate">{t("minutes", { minutes: dayMinutes(reading) })}</p>
          </header>

          <section aria-labelledby="todays-passages" className="rounded-2xl border border-line bg-white px-6 pt-7 pb-3 shadow-soft sm:px-9">
            <h2 id="todays-passages" className="text-xl font-bold text-navy">
              {t("passages")}
            </h2>
            <p className="mt-2 leading-7 text-slate" style={{ fontSize: "calc(1rem * var(--reading-scale, 1))" }}>
              {plan.instructions}
            </p>
            <ul className="mt-3 divide-y divide-line">
              {reading.passages.map((passage) => (
                <PassageLinks key={passageCode(passage)} passage={passage} />
              ))}
            </ul>
          </section>

          <section aria-labelledby="questions" className="mt-12">
            <h2 id="questions" className="text-xl font-bold text-navy">
              {t("questions")}
            </h2>
            <ol className="mt-4 divide-y divide-line border-y border-line">
              {questionsFor(plan, reading).map((question, i) => (
                <li key={question} className="flex gap-5 py-5">
                  <span aria-hidden="true" className="font-serif text-2xl leading-tight text-[#9a7a33]">
                    {i + 1}
                  </span>
                  <span className="reading-scripture text-ink">{question}</span>
                </li>
              ))}
            </ol>
          </section>

          <div className="mt-12">
            <ReadingReflection key={`${plan.slug}/${reading.day}`} plan={summary} day={reading.day} />
          </div>

          <div className="mt-12">
            <CompleteDay
              plan={summary}
              day={reading.day}
              coverage={<PlanCoverage plan={plan} />}
              recommended={<RecommendedInFrame plans={recommended} />}
            />
          </div>

          <nav aria-label={t("navigation")} className="mt-10">
            <div className="flex flex-col gap-3 sm:flex-row">
              {previous && (
                <Link href={planDayPath(plan.slug, previous.day)} rel="prev" className={stepLink}>
                  <ChevronLeft aria-hidden="true" className="size-5 shrink-0 text-slate" />
                  <span className="min-w-0">
                    <span className="block text-sm text-slate">{t("previous", { day: previous.day })}</span>
                    <span className="block truncate font-heading font-semibold text-navy">{previous.title ?? dayLabel(tBooks, previous)}</span>
                  </span>
                </Link>
              )}
              {next && (
                <Link href={planDayPath(plan.slug, next.day)} rel="next" className={`${stepLink} justify-end text-right`}>
                  <span className="min-w-0">
                    <span className="block text-sm text-slate">{t("next", { day: next.day })}</span>
                    <span className="block truncate font-heading font-semibold text-navy">{next.title ?? dayLabel(tBooks, next)}</span>
                  </span>
                  <ChevronRight aria-hidden="true" className="size-5 shrink-0 text-slate" />
                </Link>
              )}
            </div>
            <p className="mt-5 text-center">
              <Link href={`${planPath(plan.slug)}#schedule`} className="inline-flex min-h-11 items-center font-heading text-sm font-semibold text-blue underline underline-offset-4">
                {t("schedule")}
              </Link>
            </p>
          </nav>
        </article>
      </div>
    </DailyReadingFrame>
  );
}

/** Two cards side by side fit the narrow reading column; the usual grid has three. */
function RecommendedInFrame({ plans }: { plans: ReadingPlan[] }) {
  return (
    <div className="[&>ul]:lg:grid-cols-2">
      <ReadingPlanGrid plans={plans} headingLevel={4} />
    </div>
  );
}

import { Check } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { BibleLink } from "@/components/bible/bible-link";
import { CitedText } from "@/components/content/content-body";
import { SampleBadge } from "@/components/content/content-meta";
import { Container } from "@/components/shared/container";
import { Photo } from "@/components/shared/photo";
import { Link } from "@/i18n/navigation";
import { bookLabel } from "@/lib/bible/labels";
import { booksCovered, dayLabel, dayMinutes } from "@/lib/plans/passages";
import { planCategoryPath, planRoutes } from "@/lib/plans/paths";
import { getPlanCategories, getRecommendedPlans } from "@/lib/plans/repository";
import { summaryOf, type ReadingPlan } from "@/lib/plans/types";
import { SavePlanButton, StartPlanButton } from "./plan-actions";
import { PlanFacts, ReadingPlanGrid } from "./plan-card";
import { PlanCoverage } from "./plan-coverage";
import { PlanSampleNotice } from "./plans-landing";
import { ReadingCompletionScreen } from "./reading-completion-screen";
import { ReadingProgressCard } from "./reading-progress";
import { ReadingSchedule } from "./reading-schedule";

const h2 = "text-2xl font-bold text-navy";

function Points({ items }: { items: string[] }) {
  return (
    <ul className="mt-4 space-y-3">
      {items.map((item) => (
        <li key={item} className="flex gap-3 leading-7 text-ink/90">
          <Check aria-hidden="true" className="mt-1.5 size-4 shrink-0 text-[#9a7a33]" strokeWidth={3} />
          {item}
        </li>
      ))}
    </ul>
  );
}

/** Everything about one plan: what it is, whom it is for, its books and its whole schedule. */
export async function ReadingPlanDetails({ plan }: { plan: ReadingPlan }) {
  const [t, tBooks, categories, recommended] = await Promise.all([
    getTranslations("Plans"),
    getTranslations("BibleBooks"),
    getPlanCategories(),
    getRecommendedPlans(plan, 3),
  ]);
  const summary = summaryOf(plan);
  const days = plan.days.map((day) => ({
    day: day.day,
    title: day.title,
    passages: dayLabel(tBooks, day),
    minutes: dayMinutes(day),
  }));
  const books = booksCovered(plan);
  return (
    <div lang={plan.language}>
      <header className="bg-canvas">
        <Container className="grid items-center gap-8 py-10 sm:py-14 lg:grid-cols-[1.15fr_1fr] lg:gap-14">
          <div className="max-lg:order-2">
            <Link href={planRoutes.home} className="font-heading text-sm font-semibold text-blue hover:underline">
              {t("name")}
            </Link>
            <h1 className="mt-3 text-4xl leading-[1.1] font-extrabold text-navy sm:text-5xl">{plan.title}</h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-slate">{plan.summary}</p>
            <PlanFacts plan={plan} className="mt-6 text-[0.95rem]" />
            <div className="mt-8 flex flex-wrap gap-3">
              <StartPlanButton plan={summary} />
              <SavePlanButton plan={summary} />
            </div>
          </div>
          <div className="relative">
            <Photo
              id={plan.cover.photo}
              priority
              sizes="(min-width: 1024px) 45vw, 92vw"
              className="aspect-[3/2] rounded-2xl shadow-lift"
            />
            {plan.status === "demo" && <SampleBadge className="absolute top-4 left-4" />}
          </div>
        </Container>
      </header>

      <Container className="bg-white py-12 sm:py-16">
        <div className="[&>section]:mb-12">
          <ReadingCompletionScreen plan={summary} coverage={<PlanCoverage plan={plan} />} />
        </div>
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-14">
          <div className="min-w-0 space-y-12">
            <section aria-labelledby="about-plan">
              <h2 id="about-plan" className={h2}>
                {t("details.about")}
              </h2>
              <div className="[&_a]:text-blue [&_a]:underline [&_a]:decoration-gold [&_a]:underline-offset-4">
                {plan.description.map((text) => (
                  <p key={text} className="mt-4 text-[1.05rem] leading-8 text-ink/90">
                    <CitedText>{text}</CitedText>
                  </p>
                ))}
              </div>
              {plan.status === "demo" && <PlanSampleNotice subject="plan" className="mt-8" />}
            </section>
            <div className="grid gap-10 md:grid-cols-2">
              {(["audience", "learn", "objectives"] as const).map((key) => (
                <section key={key} aria-labelledby={`plan-${key}`}>
                  <h2 id={`plan-${key}`} className="text-xl font-bold text-navy">
                    {t(`details.${key}`)}
                  </h2>
                  <Points items={plan[key]} />
                </section>
              ))}
              <section aria-labelledby="plan-how">
                <h2 id="plan-how" className="text-xl font-bold text-navy">
                  {t("details.how")}
                </h2>
                <p className="mt-4 leading-7 text-ink/90">{plan.instructions}</p>
              </section>
            </div>
          </div>
          <aside className="lg:row-span-2">
            <div className="lg:sticky lg:top-24">
              <ReadingProgressCard plan={summary} />
            </div>
          </aside>
          <div className="min-w-0 space-y-12">
            <section aria-labelledby="plan-books">
              <h2 id="plan-books" className={h2}>
                {t("details.books", { count: books.length })}
              </h2>
              <ul className="mt-4 flex flex-wrap gap-2">
                {books.map((id) => (
                  <li key={id}>
                    <BibleLink
                      book={id}
                      className="inline-flex h-10 items-center rounded-full border border-line bg-white px-4 font-heading text-sm font-semibold text-navy transition-colors hover:border-navy/30"
                    >
                      {bookLabel(tBooks, id)}
                    </BibleLink>
                  </li>
                ))}
              </ul>
            </section>
            <section id="schedule" aria-labelledby="plan-schedule" className="scroll-mt-24">
              <h2 id="plan-schedule" className={h2}>
                {t("details.schedule")}
              </h2>
              <p className="mt-2 mb-6 leading-7 text-slate">{t("details.scheduleText")}</p>
              <ReadingSchedule plan={summary} days={days} />
            </section>
            <nav aria-label={t("categories.label")}>
              <ul className="flex flex-wrap gap-x-5">
                {categories
                  .filter((c) => plan.categories.includes(c.slug))
                  .map((c) => (
                    <li key={c.slug}>
                      <Link href={planCategoryPath(c.slug)} className="inline-flex min-h-11 items-center font-heading text-sm font-semibold text-blue underline underline-offset-4">
                        {c.name}
                      </Link>
                    </li>
                  ))}
              </ul>
            </nav>
          </div>
        </div>
      </Container>

      <section aria-labelledby="more-plans" className="bg-canvas py-14 sm:py-18">
        <Container>
          <h2 id="more-plans" className="text-3xl font-extrabold text-navy">
            {t("details.more")}
          </h2>
          <div className="mt-8">
            <ReadingPlanGrid plans={recommended} />
          </div>
        </Container>
      </section>
    </div>
  );
}

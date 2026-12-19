import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { LandingSection } from "@/components/content/landing";
import { ReadingPlanGrid, ReadingPlanShelf } from "@/components/plans/plan-card";
import { GroupReadingPreview, PlanResults, PlanSampleNotice, ReadingPlanCategories, ReadingPlansHero } from "@/components/plans/plans-landing";
import { ContinuePlan } from "@/components/plans/reading-plan-dashboard";
import { Container } from "@/components/shared/container";
import { FeedSkeleton } from "@/components/social/feed-skeleton";
import type { AppLocale } from "@/i18n/routing";
import { buildPageMetadata } from "@/lib/metadata";
import { plannedGroupFeatures } from "@/lib/plans/groups";
import { planCategoryPath, planRoutes } from "@/lib/plans/paths";
import { getFeaturedPlans, getPlans, getPlansIn, getPopularPlans, getShortPlans, getTopicalPlans } from "@/lib/plans/repository";
import { summaryOf } from "@/lib/plans/types";

export async function generateMetadata({ params }: PageProps<"/[locale]/reading-plans">): Promise<Metadata> {
  const { locale } = await params;
  return buildPageMetadata({ locale: locale as AppLocale, page: "readingPlans", href: planRoutes.home });
}

export default async function ReadingPlansPage({ searchParams }: PageProps<"/[locale]/reading-plans">) {
  const [t, all, featured, popular, recent, beginner, short, topical, old, young, complete] = await Promise.all([
    getTranslations("Plans"),
    getPlans(),
    getFeaturedPlans(3),
    getPopularPlans(6),
    getPlans(3),
    getPlansIn("beginner", 3),
    getShortPlans(3),
    getTopicalPlans(3),
    getPlansIn("old-testament", 3),
    getPlansIn("new-testament", 3),
    getPlansIn("complete-bible", 3),
  ]);
  const shelves = [
    { key: "beginner", plans: beginner, category: "beginner" },
    { key: "short", plans: short, category: null },
    { key: "old", plans: old, category: "old-testament" },
    { key: "new", plans: young, category: "new-testament" },
    { key: "complete", plans: complete, category: "complete-bible" },
    { key: "topical", plans: topical, category: null },
    { key: "recent", plans: recent, category: null },
  ] as const;
  const steps = ["choose", "read", "continue"] as const;

  return (
    <>
      <ReadingPlansHero />
      <div className="bg-white">
        <Container>
          <ContinuePlan plans={all.map(summaryOf)} className="pt-14" />
        </Container>
      </div>

      <LandingSection id="introduction" title={t("intro.title")} description={t("intro.text")}>
        <ol className="grid gap-8 md:grid-cols-3">
          {steps.map((key, i) => (
            <li key={key} className="border-t-2 border-gold pt-5">
              <h3 className="text-lg font-bold text-navy">
                {i + 1}. {t(`intro.steps.${key}.title`)}
              </h3>
              <p className="mt-2 leading-7 text-slate">{t(`intro.steps.${key}.text`)}</p>
            </li>
          ))}
        </ol>
        <PlanSampleNotice subject="list" className="mt-10" />
      </LandingSection>

      <LandingSection id="featured" title={t("sections.featured.title")} description={t("sections.featured.text")} tone="canvas">
        <ReadingPlanGrid plans={featured} />
      </LandingSection>

      <LandingSection id="browse" title={t("sections.browse.title")} description={t("sections.browse.text")}>
        <ReadingPlanCategories />
        <div className="mt-8">
          <Suspense fallback={<FeedSkeleton count={2} />}>
            <PlanResults searchParams={searchParams} />
          </Suspense>
        </div>
      </LandingSection>

      <LandingSection id="popular" title={t("sections.popular.title")} description={t("sections.popular.text")} tone="canvas">
        <ReadingPlanGrid plans={popular} />
      </LandingSection>

      <LandingSection id="kinds" title={t("sections.kinds.title")} description={t("sections.kinds.text")}>
        <div className="grid gap-x-14 gap-y-12 md:grid-cols-2">
          {shelves.map(({ key, plans, category }) => (
            <ReadingPlanShelf
              key={key}
              id={`plans-${key}`}
              title={t(`shelves.${key}.title`)}
              description={t(`shelves.${key}.text`)}
              plans={plans}
              more={category ? { href: planCategoryPath(category), label: t(`shelves.${key}.more`) } : undefined}
            />
          ))}
        </div>
      </LandingSection>

      <LandingSection id="together" title={t("groups.title")} description={t("groups.text")} tone="canvas">
        <GroupReadingPreview features={plannedGroupFeatures} />
      </LandingSection>
    </>
  );
}

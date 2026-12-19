import { BookMarked, Compass, GraduationCap, Sprout } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ContentGrid } from "@/components/content/content-card";
import { IntroSplit } from "@/components/preview/intro-split";
import { JourneyPreview } from "@/components/preview/journey-preview";
import { PlannedFeatureGrid } from "@/components/preview/planned-feature-grid";
import { PreviewPageHeader } from "@/components/preview/preview-page-header";
import { ReadingPlanGrid } from "@/components/plans/plan-card";
import { ButtonLink } from "@/components/shared/button-link";
import { Container } from "@/components/shared/container";
import { CtaBand } from "@/components/shared/cta-band";
import { Section } from "@/components/shared/section";
import { SectionHeading } from "@/components/shared/section-heading";
import type { AppLocale } from "@/i18n/routing";
import { contentRoutes } from "@/lib/content/paths";
import { getFeatured, getLatest } from "@/lib/content/repository";
import { buildPageMetadata } from "@/lib/metadata";
import { planRoutes } from "@/lib/plans/paths";
import { getFeaturedPlans } from "@/lib/plans/repository";
import { routes } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[locale]/grow">): Promise<Metadata> {
  const { locale } = await params;
  return buildPageMetadata({ locale: locale as AppLocale, page: "grow", href: routes.grow });
}

const features = [
  { key: "plans", icon: BookMarked },
  { key: "journeys", icon: Compass },
  { key: "courses", icon: GraduationCap },
  { key: "resources", icon: Sprout },
] as const;

const stages = ["exploring", "new", "growing", "leading"] as const;

export default async function GrowPage() {
  const [t, tCommon, devotionals, articles, plans] = await Promise.all([
    getTranslations("GrowPage"),
    getTranslations("Common"),
    getLatest("devotional", 2),
    getFeatured("article"),
    getFeaturedPlans(3),
  ]);

  return (
    <>
      <PreviewPageHeader namespace="GrowPage" photo="journal" badge={t("status.badge")} />
      <IntroSplit title={t("intro.title")} paragraphs={t.raw("intro.paragraphs") as string[]} photo="reader" />

      <Section tone="canvas">
        <Container>
          <SectionHeading title={t("available.title")} description={t("available.description")} />
          <div className="mt-12">
            <ContentGrid items={[...devotionals, ...articles]} />
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href={contentRoutes.devotionals} size="default" arrow>
              {t("available.devotionals")}
            </ButtonLink>
            <ButtonLink href={contentRoutes.articles} size="default" variant="outline" arrow>
              {t("available.articles")}
            </ButtonLink>
          </div>
        </Container>
      </Section>

      <Section tone="white">
        <Container>
          <SectionHeading title={t("plans.title")} description={t("plans.description")} />
          <div className="mt-12">
            <ReadingPlanGrid plans={plans} />
          </div>
          <ButtonLink href={planRoutes.home} size="default" arrow className="mt-8">
            {t("plans.all")}
          </ButtonLink>
        </Container>
      </Section>

      <Section tone="canvas">
        <Container>
          <SectionHeading title={t("features.title")} description={t("features.description")} />
          <PlannedFeatureGrid
            className="mt-12"
            badge={tCommon("planned")}
            features={features.map(({ key, icon }) => ({
              key,
              icon,
              title: t(`features.items.${key}.title`),
              description: t(`features.items.${key}.description`),
            }))}
          />
        </Container>
      </Section>

      <Section tone="white">
        <Container className="grid gap-14 lg:grid-cols-12 lg:items-center lg:gap-16">
          <div className="lg:col-span-6">
            <SectionHeading title={t("stages.title")} />
            <ol className="mt-10 divide-y divide-line border-y border-line">
              {stages.map((key, i) => (
                <li key={key} className="flex gap-5 py-5">
                  <span className="font-heading text-sm font-bold text-gold tabular-nums">0{i + 1}</span>
                  <div>
                    <h3 className="text-lg font-bold text-navy">{t(`stages.items.${key}.title`)}</h3>
                    <p className="mt-1 leading-7 text-slate">{t(`stages.items.${key}.description`)}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div className="lg:col-span-6">
            <JourneyPreview />
          </div>
        </Container>
      </Section>

      <CtaBand
        title={t("cta.title")}
        description={t("cta.description")}
        primary={{ href: routes.discoverJesus, label: t("cta.primary") }}
        secondary={{ href: routes.bible, label: t("cta.secondary") }}
      />
    </>
  );
}

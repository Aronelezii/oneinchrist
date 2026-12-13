import { BookMarked, CalendarDays, Compass, GraduationCap, Sprout } from "lucide-react";
import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { IntroSplit } from "@/components/preview/intro-split";
import { JourneyPreview } from "@/components/preview/journey-preview";
import { PlannedFeatureGrid } from "@/components/preview/planned-feature-grid";
import { PreviewPageHeader } from "@/components/preview/preview-page-header";
import { Container } from "@/components/shared/container";
import { CtaBand } from "@/components/shared/cta-band";
import { Section } from "@/components/shared/section";
import { SectionHeading } from "@/components/shared/section-heading";
import type { AppLocale } from "@/i18n/routing";
import { buildPageMetadata } from "@/lib/metadata";
import { routes } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[locale]/grow">): Promise<Metadata> {
  const { locale } = await params;
  return buildPageMetadata({ locale: locale as AppLocale, page: "grow", href: routes.grow });
}

const features = [
  { key: "devotionals", icon: CalendarDays },
  { key: "plans", icon: BookMarked },
  { key: "journeys", icon: Compass },
  { key: "courses", icon: GraduationCap },
  { key: "resources", icon: Sprout },
] as const;

const stages = ["exploring", "new", "growing", "leading"] as const;

export default function GrowPage() {
  const t = useTranslations("GrowPage");
  const tCommon = useTranslations("Common");

  return (
    <>
      <PreviewPageHeader namespace="GrowPage" photo="journal" />
      <IntroSplit title={t("intro.title")} paragraphs={t.raw("intro.paragraphs") as string[]} photo="reader" />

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

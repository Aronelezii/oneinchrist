import { BookOpen, CalendarDays, Languages, Library, ListChecks, Search } from "lucide-react";
import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { BibleReaderPreview } from "@/components/preview/bible-reader-preview";
import { IntroSplit } from "@/components/preview/intro-split";
import { PlannedFeatureGrid } from "@/components/preview/planned-feature-grid";
import { PreviewPageHeader } from "@/components/preview/preview-page-header";
import { Container } from "@/components/shared/container";
import { CtaBand } from "@/components/shared/cta-band";
import { Section } from "@/components/shared/section";
import { SectionHeading } from "@/components/shared/section-heading";
import type { AppLocale } from "@/i18n/routing";
import { buildPageMetadata } from "@/lib/metadata";
import { routes } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[locale]/bible">): Promise<Metadata> {
  const { locale } = await params;
  return buildPageMetadata({ locale: locale as AppLocale, page: "bible", href: routes.bible });
}

const features = [
  { key: "reading", icon: BookOpen },
  { key: "search", icon: Search },
  { key: "plans", icon: ListChecks },
  { key: "daily", icon: CalendarDays },
  { key: "study", icon: Library },
  { key: "translations", icon: Languages },
] as const;

export default function BiblePage() {
  const t = useTranslations("BiblePage");
  const tCommon = useTranslations("Common");

  return (
    <>
      <PreviewPageHeader namespace="BiblePage" photo="bibleDesk" />
      <IntroSplit title={t("intro.title")} paragraphs={t.raw("intro.paragraphs") as string[]} photo="bibleCoffee" />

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
          <div className="min-w-0 lg:col-span-7">
            <BibleReaderPreview />
          </div>
          <div className="lg:col-span-5">
            <h2 className="text-3xl font-extrabold text-navy">{t("translations.title")}</h2>
            <p className="mt-5 text-lg leading-8 text-ink/80">{t("translations.body")}</p>
            <p className="mt-5 text-sm leading-6 text-slate">{tCommon("scriptureAttribution")}</p>
          </div>
        </Container>
      </Section>

      <CtaBand
        title={t("cta.title")}
        description={t("cta.description")}
        primary={{ href: routes.discoverJesus, label: t("cta.primary") }}
        secondary={{ href: routes.grow, label: t("cta.secondary") }}
      />
    </>
  );
}

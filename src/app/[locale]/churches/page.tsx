import { BookOpenCheck, CalendarDays, Church, FileText, HandHeart, Handshake, Megaphone, ShieldCheck, UserRoundPlus } from "lucide-react";
import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { ChurchProfilePreview } from "@/components/preview/church-profile-preview";
import { IntroSplit } from "@/components/preview/intro-split";
import { PlannedFeatureGrid } from "@/components/preview/planned-feature-grid";
import { PreviewPageHeader } from "@/components/preview/preview-page-header";
import { ValueList } from "@/components/preview/value-list";
import { Container } from "@/components/shared/container";
import { CtaBand } from "@/components/shared/cta-band";
import { Section } from "@/components/shared/section";
import { SectionHeading } from "@/components/shared/section-heading";
import type { AppLocale } from "@/i18n/routing";
import { buildPageMetadata } from "@/lib/metadata";
import { routes } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[locale]/churches">): Promise<Metadata> {
  const { locale } = await params;
  return buildPageMetadata({ locale: locale as AppLocale, page: "churches", href: routes.churches });
}

const features = [
  { key: "profiles", icon: Church },
  { key: "events", icon: CalendarDays },
  { key: "resources", icon: FileText },
  { key: "connect", icon: UserRoundPlus },
  { key: "ministries", icon: Megaphone },
] as const;

const principles = [
  { key: "faith", icon: BookOpenCheck },
  { key: "honest", icon: ShieldCheck },
  { key: "local", icon: HandHeart },
] as const;

export default function ChurchesPage() {
  const t = useTranslations("ChurchesPage");
  const tCommon = useTranslations("Common");

  return (
    <>
      <PreviewPageHeader namespace="ChurchesPage" photo="churchBuilding" />
      <IntroSplit title={t("intro.title")} paragraphs={t.raw("intro.paragraphs") as string[]} photo="churches" />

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
            <div className="flex items-center gap-3">
              <Handshake aria-hidden="true" className="size-7 text-gold" />
              <h2 className="text-3xl font-extrabold text-navy sm:text-4xl">{t("principles.title")}</h2>
            </div>
            <div className="mt-10 [&_ul]:sm:grid-cols-1">
              <ValueList
                items={principles.map(({ key, icon }) => ({
                  key,
                  icon,
                  title: t(`principles.items.${key}.title`),
                  description: t(`principles.items.${key}.description`),
                }))}
              />
            </div>
          </div>
          <div className="mx-auto w-full max-w-md lg:col-span-6">
            <ChurchProfilePreview />
          </div>
        </Container>
      </Section>

      <CtaBand
        title={t("cta.title")}
        description={t("cta.description")}
        primary={{ href: routes.contact, label: t("cta.primary") }}
        secondary={{ href: routes.statementOfFaith, label: t("cta.secondary") }}
      />
    </>
  );
}

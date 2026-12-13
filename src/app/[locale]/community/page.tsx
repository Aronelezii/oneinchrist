import {
  Globe2,
  HandHeart,
  HeartHandshake,
  Lock,
  MessageSquareText,
  MessagesSquare,
  PlaySquare,
  Quote,
  ShieldCheck,
  Church,
  UsersRound,
} from "lucide-react";
import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { CommunityPreview } from "@/components/home/community-preview";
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

export async function generateMetadata({ params }: PageProps<"/[locale]/community">): Promise<Metadata> {
  const { locale } = await params;
  return buildPageMetadata({ locale: locale as AppLocale, page: "community", href: routes.community });
}

const features = [
  { key: "posts", icon: MessageSquareText },
  { key: "testimonies", icon: Quote },
  { key: "groups", icon: UsersRound },
  { key: "prayer", icon: HandHeart },
  { key: "videos", icon: PlaySquare },
  { key: "discussions", icon: MessagesSquare },
  { key: "global", icon: Globe2 },
] as const;

const principles = [
  { key: "healthy", icon: HeartHandshake },
  { key: "safe", icon: ShieldCheck },
  { key: "church", icon: Church },
  { key: "privacy", icon: Lock },
] as const;

export default function CommunityPage() {
  const t = useTranslations("CommunityPage");
  const tCommon = useTranslations("Common");

  return (
    <>
      <PreviewPageHeader namespace="CommunityPage" photo="worship" />
      <IntroSplit title={t("intro.title")} paragraphs={t.raw("intro.paragraphs") as string[]} photo="community" />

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

      <Section tone="white" className="overflow-hidden">
        <Container className="grid gap-14 lg:grid-cols-12 lg:items-center lg:gap-16">
          <div className="lg:col-span-5">
            <SectionHeading title={t("principles.title")} />
            <div className="mt-10">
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
          <div className="lg:col-span-7">
            <CommunityPreview />
          </div>
        </Container>
      </Section>

      <CtaBand
        title={t("cta.title")}
        description={t("cta.description")}
        primary={{ href: routes.discoverJesus, label: t("cta.primary") }}
        secondary={{ href: routes.mission, label: t("cta.secondary") }}
      />
    </>
  );
}

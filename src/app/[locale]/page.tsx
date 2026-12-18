import type { Metadata } from "next";
import { ChurchesSection } from "@/components/home/churches";
import { DailyVerseSection } from "@/components/home/daily-verse";
import { CommunitySection } from "@/components/home/community";
import { DiscoverSection } from "@/components/home/discover";
import { FinalCta } from "@/components/home/final-cta";
import { GrowSection } from "@/components/home/grow";
import { Hero } from "@/components/home/hero";
import { MissionSection } from "@/components/home/mission";
import { PillarsSection } from "@/components/home/pillars";
import { ShareSection } from "@/components/home/share";
import type { AppLocale } from "@/i18n/routing";
import { buildPageMetadata } from "@/lib/metadata";
import { routes } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  return buildPageMetadata({ locale: locale as AppLocale, page: "home", href: routes.home });
}

export default function HomePage() {
  return (
    <>
      <Hero />
      <MissionSection />
      <PillarsSection />
      <DiscoverSection />
      <DailyVerseSection />
      <GrowSection />
      <CommunitySection />
      <ChurchesSection />
      <ShareSection />
      <FinalCta />
    </>
  );
}

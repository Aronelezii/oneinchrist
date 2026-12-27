import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { routes } from "@/config/routes";
import { Churches } from "@/features/website/home/churches";
import { DivisionMosaic } from "@/features/website/home/division-mosaic";
import { FinalCall } from "@/features/website/home/final-call";
import { GlobalCommunity } from "@/features/website/home/global-community";
import { Grow } from "@/features/website/home/grow";
import { Hero } from "@/features/website/home/hero";
import { Mission } from "@/features/website/home/mission";
import { Purpose } from "@/features/website/home/purpose";
import { createPageMetadata } from "@/lib/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Home");
  return createPageMetadata({
    title: t("metaTitle"),
    description: t("metaDescription"),
    path: routes.public.home,
    absoluteTitle: true,
  });
}

export default function HomePage() {
  return (
    <>
      <Hero />
      <Purpose />
      <DivisionMosaic />
      <Grow />
      <Mission />
      <GlobalCommunity />
      <Churches />
      <FinalCall />
    </>
  );
}

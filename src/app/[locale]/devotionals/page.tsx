import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ContentGrid, ContentRow, FeatureCard } from "@/components/content/content-card";
import { CategoryNav, SampleNotice } from "@/components/content/content-extras";
import { ContentSearchForm } from "@/components/content/content-search-form";
import { BrowseAll, LandingSection } from "@/components/content/landing";
import { SavedOnDevice } from "@/components/content/saved-on-device";
import { TodaysDevotional } from "@/components/content/todays-devotional";
import { ButtonLink } from "@/components/shared/button-link";
import { Container } from "@/components/shared/container";
import { Eyebrow } from "@/components/shared/eyebrow";
import { Photo } from "@/components/shared/photo";
import type { AppLocale } from "@/i18n/routing";
import { contentRoutes } from "@/lib/content/paths";
import { getFeatured, getLatest, getPopular } from "@/lib/content/repository";
import { buildPageMetadata } from "@/lib/metadata";

export async function generateMetadata({ params }: PageProps<"/[locale]/devotionals">): Promise<Metadata> {
  const { locale } = await params;
  return buildPageMetadata({ locale: locale as AppLocale, page: "devotionals", href: contentRoutes.devotionals });
}

export default async function DevotionalsPage({ searchParams }: PageProps<"/[locale]/devotionals">) {
  const [t, [featured], latest, popular, articles] = await Promise.all([
    getTranslations("Content"),
    getFeatured("devotional"),
    getLatest("devotional", 4),
    getPopular("devotional", 6),
    getPopular("article", 3),
  ]);
  const recent = latest.filter((i) => i.slug !== featured?.slug).slice(0, 3);
  return (
    <>
      <section className="overflow-hidden bg-canvas">
        <Container className="grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[1.1fr_1fr] lg:gap-16 lg:py-20">
          <div>
            <Eyebrow>{t("devotionals.eyebrow")}</Eyebrow>
            <h1 className="mt-5 font-serif text-[2.75rem] leading-[1.08] font-semibold tracking-normal text-navy sm:text-6xl">
              {t("devotionals.title")}
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-slate">{t("devotionals.description")}</p>
            <ContentSearchForm kind="devotional" className="mt-8 max-w-xl" />
          </div>
          <Photo
            id="journal"
            priority
            sizes="(min-width: 1024px) 45vw, 92vw"
            className="aspect-[4/3] rounded-2xl shadow-lift lg:aspect-[5/4]"
          />
        </Container>
      </section>

      <LandingSection id="today" title={t("devotionals.today")} description={t("devotionals.todayText")}>
        <TodaysDevotional />
        <SampleNotice subject="list" className="mt-8" />
      </LandingSection>

      <SavedOnDevice />

      {featured && (
        <LandingSection id="featured" title={t("devotionals.featured")} className="pt-0 sm:pt-0">
          <FeatureCard item={featured} label={t("featuredLabel")} />
        </LandingSection>
      )}

      <LandingSection id="latest" title={t("devotionals.latest")} tone="canvas">
        <ContentGrid items={recent} />
      </LandingSection>

      <LandingSection id="categories" title={t("categories.title")} description={t("devotionals.categoriesText")}>
        <CategoryNav kind="devotional" />
      </LandingSection>

      <LandingSection id="popular" title={t("popular.title")} description={t("popular.text")} tone="canvas">
        <ol className="grid gap-x-14 md:grid-cols-2">
          {popular.map((item, i) => (
            <li key={item.slug} className="border-t border-line">
              <ContentRow item={item} number={i + 1} />
            </li>
          ))}
        </ol>
      </LandingSection>

      <BrowseAll kind="devotional" searchParams={searchParams} />

      <LandingSection id="recommended" title={t("devotionals.recommended")} description={t("devotionals.recommendedText")} tone="canvas">
        <ContentGrid items={articles} />
        <ButtonLink href={contentRoutes.articles} variant="outline" size="default" arrow className="mt-8">
          {t("articles.all")}
        </ButtonLink>
      </LandingSection>
    </>
  );
}

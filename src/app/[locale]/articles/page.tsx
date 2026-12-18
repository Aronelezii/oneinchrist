import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ContentGrid, ContentRow, FeatureCard } from "@/components/content/content-card";
import { AuthorImage, CategoryNav, SampleNotice } from "@/components/content/content-extras";
import { ContentSearchForm } from "@/components/content/content-search-form";
import { BrowseAll, LandingSection } from "@/components/content/landing";
import { SavedOnDevice } from "@/components/content/saved-on-device";
import { ButtonLink } from "@/components/shared/button-link";
import { PageHero } from "@/components/shared/page-hero";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { authorPath, contentRoutes } from "@/lib/content/paths";
import { getAuthors, getFeatured, getLatest, getPopular } from "@/lib/content/repository";
import { buildPageMetadata } from "@/lib/metadata";

export async function generateMetadata({ params }: PageProps<"/[locale]/articles">): Promise<Metadata> {
  const { locale } = await params;
  return buildPageMetadata({ locale: locale as AppLocale, page: "articles", href: contentRoutes.articles });
}

export default async function ArticlesPage({ searchParams }: PageProps<"/[locale]/articles">) {
  const [t, [featured], latest, popular, authors, devotionals] = await Promise.all([
    getTranslations("Content"),
    getFeatured("article"),
    getLatest("article", 4),
    getPopular("article", 6),
    getAuthors(),
    getPopular("devotional", 3),
  ]);
  const recent = latest.filter((i) => i.slug !== featured?.slug).slice(0, 3);
  return (
    <>
      <PageHero eyebrow={t("articles.eyebrow")} title={t("articles.title")} description={t("articles.description")} photo="bibleHand">
        <ContentSearchForm kind="article" className="max-w-xl [&_button]:bg-gold [&_button]:text-navy-deep [&_button:hover]:bg-[#cba65a]" />
      </PageHero>

      {featured && (
        <LandingSection id="featured" title={t("articles.featured")} tone="canvas">
          <FeatureCard item={featured} label={t("featuredLabel")} />
          <SampleNotice subject="list" className="mt-8" />
        </LandingSection>
      )}

      <SavedOnDevice />

      <LandingSection id="latest" title={t("articles.latest")}>
        <ContentGrid items={recent} />
      </LandingSection>

      <LandingSection id="categories" title={t("categories.title")} description={t("articles.categoriesText")} tone="canvas">
        <CategoryNav kind="article" />
      </LandingSection>

      <LandingSection id="popular" title={t("popular.title")} description={t("popular.text")}>
        <ol className="grid gap-x-14 md:grid-cols-2">
          {popular.map((item, i) => (
            <li key={item.slug} className="border-t border-line">
              <ContentRow item={item} number={i + 1} />
            </li>
          ))}
        </ol>
      </LandingSection>

      <LandingSection id="authors" title={t("author.listTitle")} tone="canvas">
        <ul className="grid gap-5 md:grid-cols-3">
          {authors.map((author) => (
            <li key={author.slug} className="relative flex gap-4 rounded-2xl border border-line bg-white p-6 shadow-soft transition-shadow hover:shadow-lift">
              <AuthorImage author={author} size={56} />
              <div>
                <h3 className="text-lg font-bold text-navy">
                  <Link href={authorPath(author.slug)} className="after:absolute after:inset-0 after:rounded-2xl hover:text-blue">
                    {author.name}
                  </Link>
                </h3>
                <p className="mt-1 text-sm leading-6 text-slate">{author.interests.join(", ")}</p>
              </div>
            </li>
          ))}
        </ul>
      </LandingSection>

      <BrowseAll kind="article" searchParams={searchParams} />

      <LandingSection id="recommended" title={t("articles.recommended")} description={t("articles.recommendedText")} tone="canvas">
        <ContentGrid items={devotionals} />
        <ButtonLink href={contentRoutes.devotionals} variant="outline" size="default" arrow className="mt-8">
          {t("devotionals.all")}
        </ButtonLink>
      </LandingSection>
    </>
  );
}

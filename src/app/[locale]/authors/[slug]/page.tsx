import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { ContentGrid } from "@/components/content/content-card";
import { AuthorImage, SampleNotice } from "@/components/content/content-extras";
import { LandingSection } from "@/components/content/landing";
import { Container } from "@/components/shared/container";
import { Eyebrow } from "@/components/shared/eyebrow";
import type { AppLocale } from "@/i18n/routing";
import { authorPath } from "@/lib/content/paths";
import { getAuthor, getAuthors, getByAuthor } from "@/lib/content/repository";
import { buildContentMetadata } from "@/lib/metadata";

type Props = PageProps<"/[locale]/authors/[slug]">;

export const generateStaticParams = async () => (await getAuthors()).map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const author = await getAuthor(slug);
  if (!author) return {};
  return buildContentMetadata({
    locale: locale as AppLocale,
    href: authorPath(slug),
    title: author.name,
    description: author.bio,
    index: author.status === "published",
  });
}

export default async function AuthorPage({ params }: Props) {
  const { slug } = await params;
  const author = await getAuthor(slug);
  if (!author) notFound();
  const [t, devotionals, articles] = await Promise.all([
    getTranslations("Content"),
    getByAuthor("devotional", slug),
    getByAuthor("article", slug),
  ]);
  return (
    <>
      <header className="border-b border-line bg-canvas">
        <Container className="max-w-5xl py-12 sm:py-16">
          <div className="flex flex-col gap-7 sm:flex-row sm:gap-10">
            <AuthorImage author={author} size={128} />
            <div>
              <Eyebrow>{t("author.eyebrow")}</Eyebrow>
              <h1 className="mt-3 text-4xl font-extrabold text-navy sm:text-5xl">{author.name}</h1>
              <p className="mt-5 max-w-2xl text-lg leading-8 text-ink/80">{author.bio}</p>
              <h2 className="mt-7 font-heading font-bold text-navy">{t("author.interests")}</h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {author.interests.map((interest) => (
                  <li key={interest} className="rounded-full bg-white px-3.5 py-1.5 text-sm text-ink/80 ring-1 ring-line">
                    {interest}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          {author.status === "demo" && <SampleNotice subject="author" className="mt-10" />}
        </Container>
      </header>
      <LandingSection id="devotionals" title={t("author.devotionals")}>
        {devotionals.length > 0 ? <ContentGrid items={devotionals} /> : <p className="leading-7 text-slate">{t("author.noDevotionals", { name: author.name })}</p>}
      </LandingSection>
      <LandingSection id="articles" title={t("author.articles")} tone="canvas">
        {articles.length > 0 ? <ContentGrid items={articles} /> : <p className="leading-7 text-slate">{t("author.noArticles", { name: author.name })}</p>}
      </LandingSection>
    </>
  );
}

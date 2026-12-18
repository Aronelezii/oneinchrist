import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { ContentBlocks, ReferenceList } from "@/components/content/content-body";
import { AuthorProfile, Byline, RelatedContent, SampleNotice } from "@/components/content/content-extras";
import { CopyButton, ReadingArea } from "@/components/content/reading-area";
import { ReadingNotes } from "@/components/content/reading-notes";
import { Container } from "@/components/shared/container";
import { Photo } from "@/components/shared/photo";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { referenceLabel } from "@/lib/bible/labels";
import { categoryPath, contentPath } from "@/lib/content/paths";
import { getCategory, getItem, getLatest, getRelated } from "@/lib/content/repository";
import { referencesIn } from "@/lib/content/scripture";
import type { ContentSection } from "@/lib/content/types";
import { buildContentMetadata } from "@/lib/metadata";

type Props = PageProps<"/[locale]/articles/[slug]">;

export const generateStaticParams = async () => (await getLatest("article")).map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const item = await getItem("article", slug);
  if (!item) return {};
  return buildContentMetadata({
    locale: locale as AppLocale,
    href: contentPath(item),
    title: item.title,
    description: item.description,
    index: item.status === "published",
    publishedAt: item.publishedAt,
  });
}

function Contents({ sections }: { sections: ContentSection[] }) {
  return (
    <ol className="space-y-0.5">
      {sections.map((s, i) => (
        <li key={s.id}>
          <a href={`#${s.id}`} className="flex gap-3 rounded-xl px-2 py-2.5 text-[0.95rem] leading-6 text-ink/80 transition-colors hover:bg-canvas hover:text-navy">
            <span aria-hidden="true" className="w-4 shrink-0 font-heading font-bold text-[#9a7a33] tabular-nums">
              {i + 1}
            </span>
            {s.heading}
          </a>
        </li>
      ))}
    </ol>
  );
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const item = await getItem("article", slug);
  if (!item) notFound();
  const [t, tBooks, category, related, devotionals] = await Promise.all([
    getTranslations("Content"),
    getTranslations("BibleBooks"),
    getCategory("article", item.categories[0]),
    getRelated(item, "article", 3),
    getRelated(item, "devotional", 3),
  ]);
  const references = referencesIn(item);
  // A table of contents only helps when there is something to find.
  const contents = item.sections.length >= 3;

  return (
    <>
      <ReadingArea item={{ kind: item.kind, slug: item.slug, title: item.title }}>
        <article lang={item.language} className="bg-white pb-16">
          <header className="border-b border-line bg-canvas">
            <Container className="grid items-center gap-10 py-12 lg:grid-cols-[1.15fr_1fr] lg:gap-16 lg:py-16">
              <div>
                {category && (
                  <Link href={categoryPath("article", category.slug)} className="font-heading text-sm font-semibold text-blue hover:underline">
                    {category.name}
                  </Link>
                )}
                <h1 className="mt-4 text-4xl leading-[1.08] font-extrabold text-navy sm:text-5xl">{item.title}</h1>
                <p className="mt-5 text-xl leading-8 text-slate">{item.subtitle}</p>
                <Byline item={item} className="mt-8" />
              </div>
              <Photo id={item.cover.photo} priority sizes="(min-width: 1024px) 45vw, 92vw" className="aspect-[3/2] rounded-2xl shadow-soft" />
            </Container>
          </header>

          <Container className="grid gap-x-14 pt-10 lg:grid-cols-[16rem_minmax(0,43rem)] lg:pt-14 xl:gap-x-24">
            <aside className="print:hidden">
              {contents && (
                <>
                  <details className="rounded-2xl border border-line p-5 lg:hidden">
                    <summary className="cursor-pointer font-heading font-bold text-navy">{t("sections.contents")}</summary>
                    <nav aria-label={t("sections.contents")} className="mt-3">
                      <Contents sections={item.sections} />
                    </nav>
                  </details>
                  <nav aria-labelledby="contents-title" className="sticky top-40 hidden lg:block">
                    <h2 id="contents-title" className="mb-3 px-2 font-heading text-base font-bold text-navy">
                      {t("sections.contents")}
                    </h2>
                    <Contents sections={item.sections} />
                  </nav>
                </>
              )}
            </aside>

            <div className="min-w-0">
              {item.status === "demo" && <SampleNotice subject="piece" className="max-lg:mt-6" />}
              <div className="reading">
                <ContentBlocks blocks={item.introduction} />
                {item.sections.map((s) => (
                  <section key={s.id} aria-labelledby={s.id}>
                    <h2 id={s.id}>{s.heading}</h2>
                    <ContentBlocks blocks={s.blocks} />
                  </section>
                ))}
              </div>

              <section aria-labelledby="references" className="mt-16 rounded-2xl bg-canvas p-6 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 id="references" className="text-xl font-bold text-navy">
                    {t("sections.references")}
                  </h2>
                  <CopyButton
                    label={t("copyReferences")}
                    text={references.map((r) => referenceLabel(tBooks, r.book, r.chapter, r.verse, r.endVerse)).join("; ")}
                  />
                </div>
                <p className="mt-1 mb-4 text-slate">{t("sections.referencesText")}</p>
                <ReferenceList references={references} />
                {item.relatedPassages.length > 0 && (
                  <>
                    <h2 className="mt-8 mb-4 text-xl font-bold text-navy">{t("sections.relatedPassages")}</h2>
                    <ReferenceList references={item.relatedPassages} />
                  </>
                )}
              </section>
              <div className="mt-12">
                <AuthorProfile slug={item.author} />
              </div>
            </div>
          </Container>
        </article>
      </ReadingArea>
      <Container className="grid gap-x-14 pb-16 lg:grid-cols-[16rem_minmax(0,43rem)] xl:gap-x-24 print:hidden">
        <div className="lg:col-start-2">
          <ReadingNotes key={item.slug} kind="article" slug={item.slug} />
        </div>
      </Container>
      <RelatedContent id="related" title={t("articles.related")} items={related} />
      <RelatedContent id="related-devotionals" title={t("articles.relatedOther")} items={devotionals} tone="white" />
    </>
  );
}

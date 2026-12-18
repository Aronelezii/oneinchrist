import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { CitedText, ContentBlocks, ReferenceList, ScripturePassage } from "@/components/content/content-body";
import { AuthorProfile, Byline, RelatedContent, SampleNotice } from "@/components/content/content-extras";
import { ReadingArea } from "@/components/content/reading-area";
import { ReadingNotes } from "@/components/content/reading-notes";
import { Container } from "@/components/shared/container";
import { Photo } from "@/components/shared/photo";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { categoryPath, contentPath } from "@/lib/content/paths";
import { getCategory, getItem, getLatest, getRelated } from "@/lib/content/repository";
import { referencesIn } from "@/lib/content/scripture";
import { buildContentMetadata } from "@/lib/metadata";

type Props = PageProps<"/[locale]/devotionals/[slug]">;

export const generateStaticParams = async () => (await getLatest("devotional")).map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const item = await getItem("devotional", slug);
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

export default async function DevotionalPage({ params }: Props) {
  const { slug } = await params;
  const item = await getItem("devotional", slug);
  if (!item) notFound();
  const [t, category, related, articles] = await Promise.all([
    getTranslations("Content"),
    getCategory("devotional", item.categories[0]),
    getRelated(item, "devotional", 3),
    getRelated(item, "article", 3),
  ]);

  return (
    <>
      <ReadingArea item={{ kind: item.kind, slug: item.slug, title: item.title }}>
        <article lang={item.language} className="bg-white pb-16">
          <header className="mx-auto max-w-3xl px-5 pt-12 text-center sm:px-8 sm:pt-16">
            {category && (
              <Link href={categoryPath("devotional", category.slug)} className="font-heading text-sm font-semibold text-blue hover:underline">
                {category.name}
              </Link>
            )}
            <h1 className="mt-4 font-serif text-4xl leading-[1.12] font-semibold tracking-normal text-navy sm:text-[3.4rem]">
              {item.title}
            </h1>
            <p className="mt-5 font-serif text-xl leading-8 text-slate italic">{item.subtitle}</p>
            <Byline item={item} className="mt-8 justify-center" />
          </header>
          <Container className="mt-10 max-w-5xl">
            <Photo
              id={item.cover.photo}
              priority
              sizes="(min-width: 1024px) 960px, 92vw"
              className="aspect-[3/2] rounded-2xl sm:aspect-[2/1]"
            />
          </Container>

          <div className="mx-auto max-w-[43rem] px-5 sm:px-8">
            {item.status === "demo" && <SampleNotice subject="piece" className="mt-10" />}

            <section aria-labelledby="passage" className="mt-12">
              <h2 id="passage" className="mb-4 text-xl font-bold text-navy">
                {t("sections.scripture")}
              </h2>
              <ScripturePassage reference={item.scripture} large />
            </section>

            <div className="reading">
              <section aria-labelledby="reflection">
                <h2 id="reflection">{t("sections.reflection")}</h2>
                <ContentBlocks blocks={item.reflection} />
              </section>
              <section aria-labelledby="application">
                <h2 id="application">{t("sections.application")}</h2>
                <ul>
                  {item.application.map((text) => (
                    <li key={text}>
                      <CitedText>{text}</CitedText>
                    </li>
                  ))}
                </ul>
              </section>
              <section aria-labelledby="questions">
                <h2 id="questions">{t("sections.questions")}</h2>
                <ol className="my-6 divide-y divide-line border-y border-line">
                  {item.questions.map((text, i) => (
                    <li key={text} className="flex gap-5 py-5">
                      <span aria-hidden="true" className="font-serif text-[1.4em] leading-tight text-gold">
                        {i + 1}
                      </span>
                      <span className="font-serif">
                        <CitedText>{text}</CitedText>
                      </span>
                    </li>
                  ))}
                </ol>
              </section>
              <section aria-labelledby="prayer" className="mt-14 rounded-2xl bg-navy-deep px-7 py-9 text-white sm:px-11 sm:py-12">
                <h2 id="prayer" className="mt-0! text-gold!">
                  {t("sections.prayer")}
                </h2>
                <p className="my-0! font-serif text-[1.1em] text-white/90">{item.prayer}</p>
              </section>
            </div>

            <section aria-labelledby="references" className="mt-12">
              <h2 id="references" className="text-xl font-bold text-navy">
                {t("sections.references")}
              </h2>
              <p className="mt-1 mb-4 text-slate">{t("sections.referencesText")}</p>
              <ReferenceList references={referencesIn(item)} />
            </section>
            <div className="mt-14">
              <AuthorProfile slug={item.author} />
            </div>
          </div>
        </article>
      </ReadingArea>
      <div className="bg-white px-5 pb-16 sm:px-8 print:hidden">
        <div className="mx-auto max-w-[39rem]">
          <ReadingNotes key={item.slug} kind="devotional" slug={item.slug} />
        </div>
      </div>
      <RelatedContent id="related" title={t("devotionals.related")} items={related} />
      <RelatedContent id="related-articles" title={t("devotionals.relatedOther")} items={articles} tone="white" />
    </>
  );
}

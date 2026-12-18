import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { BookList } from "@/components/bible/book-list";
import { SocialPageHeader } from "@/components/social/page-header";
import type { AppLocale } from "@/i18n/routing";
import { bibleRoutes } from "@/lib/bible/paths";
import { buildPageMetadata } from "@/lib/metadata";

export async function generateMetadata({ params }: PageProps<"/[locale]/bible/books">): Promise<Metadata> {
  const { locale } = await params;
  return buildPageMetadata({ locale: locale as AppLocale, page: "bibleBooks", href: bibleRoutes.books });
}

export default async function BibleBooksPage() {
  const t = await getTranslations("Bible.books");
  return (
    <>
      <SocialPageHeader title={t("allTitle")} description={t("allDescription")} />
      <div className="space-y-12">
        {(["old", "new"] as const).map((testament) => (
          <section key={testament} aria-labelledby={`testament-${testament}`}>
            <h2 id={`testament-${testament}`} className="mb-5 font-heading text-2xl font-extrabold text-navy">
              {t(`${testament}Title`)}
            </h2>
            <BookList testament={testament} headingLevel={3} />
          </section>
        ))}
      </div>
    </>
  );
}

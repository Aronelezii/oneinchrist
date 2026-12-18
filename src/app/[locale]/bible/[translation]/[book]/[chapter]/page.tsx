import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Reader } from "@/components/bible/reader";
import { TranslationUnavailable } from "@/components/bible/translation-unavailable";
import type { AppLocale } from "@/i18n/routing";
import { adjacentChapter, getBook, getBookBySlug, parseChapter, type ChapterRef } from "@/lib/bible/books";
import { referenceLabel } from "@/lib/bible/labels";
import { chapterVerses, getChapter, getVerseCounts } from "@/lib/bible/provider";
import { getChapterUserData } from "@/lib/bible/queries";
import { passagePath } from "@/lib/bible/reference";
import { activeTranslations, defaultTranslationId, getTranslation, type Translation } from "@/lib/bible/translations";
import type { TranslationInfo } from "@/lib/bible/types";
import { buildPassageMetadata } from "@/lib/metadata";

type Props = PageProps<"/[locale]/bible/[translation]/[book]/[chapter]">;

/** The address decides between a page, a redirect and a real 404, so wait for it. */
export const instant = false;

/** A sample; the other 1,188 chapters are rendered on their first visit. */
export function generateStaticParams() {
  return [{ translation: defaultTranslationId, book: getBook("JHN").slug, chapter: "3" }];
}

async function resolve(params: Props["params"]) {
  const { locale, translation, book: slug, chapter: number } = await params;
  const book = getBookBySlug(slug);
  const chapter = book && parseChapter(book, number);
  return { locale: locale as AppLocale, translation: getTranslation(translation), book, chapter };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, translation, book, chapter } = await resolve(params);
  if (!book || !chapter) return {};
  if (!translation) return { robots: { index: false } };
  const [t, tBooks] = await Promise.all([getTranslations("Bible.passage"), getTranslations("BibleBooks")]);
  const reference = referenceLabel(tBooks, book.id, chapter);
  return buildPassageMetadata({
    locale,
    href: passagePath(translation.id, book.id, chapter),
    title: t("metaTitle", { reference, abbreviation: translation.abbreviation }),
    description: t("metaDescription", { reference, translation: translation.name }),
  });
}

const info = (t: Translation): TranslationInfo => ({
  id: t.id,
  name: t.name,
  abbreviation: t.abbreviation,
  languageCode: t.languageCode,
  attribution: t.attribution,
  canCopy: t.permissions.copy,
  canShare: t.permissions.share,
});
const place = (ref: ChapterRef | null) => ref && { book: ref.book.id, chapter: ref.chapter };

export default async function ChapterPage({ params }: Props) {
  const { translation, book, chapter } = await resolve(params);
  if (!book || !chapter) notFound();
  if (!translation) return <TranslationUnavailable book={book.id} chapter={chapter} />;

  const content = getChapter(translation, book.id, chapter);
  const present = chapterVerses(content);
  const last = getVerseCounts(translation, book.id)[chapter - 1];
  const omitted = Array.from({ length: last }, (_, i) => i + 1).filter((verse) => !present.has(verse));
  return (
    <Reader
      key={`${translation.id}.${book.id}.${chapter}`}
      translation={info(translation)}
      translations={activeTranslations.map(info)}
      book={book.id}
      chapter={chapter}
      blocks={content.blocks}
      omitted={omitted}
      previous={place(adjacentChapter(book, chapter, -1))}
      next={place(adjacentChapter(book, chapter, 1))}
      // Not awaited: private data streams in after the public text.
      userData={getChapterUserData(translation, book.id, chapter)}
    />
  );
}

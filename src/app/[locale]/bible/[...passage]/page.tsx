import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { BookView } from "@/components/bible/book-view";
import { ChapterView } from "@/components/bible/chapter-view";
import { TranslationUnavailable } from "@/components/bible/translation-unavailable";
import { redirect } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { parsePassageAddress } from "@/lib/bible/address";
import { bookLabel, referenceLabel } from "@/lib/bible/labels";
import { bibleRoutes } from "@/lib/bible/paths";
import { passagePath } from "@/lib/bible/reference";
import { defaultTranslationId, getTranslation } from "@/lib/bible/translations";
import { buildPassageMetadata } from "@/lib/metadata";

/**
 * Books and chapters: /bible/john and /bible/john/3 in the default
 * translation, /bible/<translation>/john/3 in any other.
 */
type Props = PageProps<"/[locale]/bible/[...passage]">;

/** The address decides between a page, a redirect and a real 404, so wait for it. */
export const instant = false;

/** A sample; every other book and chapter is rendered on its first visit. */
export function generateStaticParams() {
  return [{ passage: ["john"] }, { passage: ["john", "3"] }];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, passage } = await params;
  const address = parsePassageAddress(passage);
  if (!address) return {};
  const translation = getTranslation(address.translation);
  if (!translation || !address.book) return { robots: { index: false } };
  const [t, tBooks] = await Promise.all([getTranslations("Bible.passage"), getTranslations("BibleBooks")]);
  const { abbreviation, name } = translation;
  const { book, chapter } = address;
  const common = { locale: locale as AppLocale, href: passagePath(translation.id, book.id, chapter) };
  if (!chapter) {
    const label = bookLabel(tBooks, book.id);
    return buildPassageMetadata({
      ...common,
      title: t("bookMetaTitle", { book: label, abbreviation }),
      description: t("bookMetaDescription", { book: label, translation: name }),
    });
  }
  const reference = referenceLabel(tBooks, book.id, chapter);
  return buildPassageMetadata({
    ...common,
    title: t("metaTitle", { reference, abbreviation }),
    description: t("metaDescription", { reference, translation: name }),
  });
}

export default async function PassagePage({ params }: Props) {
  const { locale, passage } = await params;
  const address = parsePassageAddress(passage);
  if (!address) notFound();
  const { book, chapter } = address;
  const translation = getTranslation(address.translation);
  if (!translation) return <TranslationUnavailable book={book?.id} chapter={chapter ?? undefined} />;
  // One address per passage: the default translation is left out.
  if (!book || (address.explicit && translation.id === defaultTranslationId)) {
    return redirect({
      href: book ? passagePath(translation.id, book.id, chapter) : bibleRoutes.books,
      locale: locale as AppLocale,
    });
  }
  return chapter ? (
    <ChapterView translation={translation} book={book} chapter={chapter} />
  ) : (
    <BookView translation={translation} book={book} />
  );
}

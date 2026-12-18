import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { BookList } from "@/components/bible/book-list";
import { SocialPageHeader } from "@/components/social/page-header";
import type { AppLocale } from "@/i18n/routing";
import { bibleRoutes } from "@/lib/bible/paths";
import { buildPageMetadata } from "@/lib/metadata";

export async function generateMetadata({ params }: PageProps<"/[locale]/bible/old-testament">): Promise<Metadata> {
  const { locale } = await params;
  return buildPageMetadata({ locale: locale as AppLocale, page: "bibleOldTestament", href: bibleRoutes.oldTestament });
}

export default async function BibleOldTestamentPage() {
  const t = await getTranslations("Bible.books");
  return (
    <>
      <SocialPageHeader title={t("oldTitle")} description={t("oldDescription")} />
      <BookList testament="old" />
    </>
  );
}

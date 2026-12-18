import { notFound } from "next/navigation";
import { TranslationUnavailable } from "@/components/bible/translation-unavailable";
import { redirect } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { bibleRoutes } from "@/lib/bible/paths";
import { defaultTranslationId, getTranslation } from "@/lib/bible/translations";

export const metadata = { robots: { index: false } };

/** The address decides between a page, a redirect and a real 404, so wait for it. */
export const instant = false;

export function generateStaticParams() {
  return [{ translation: defaultTranslationId }];
}

/** /bible/web leads to the list of books. */
export default async function TranslationPage({ params }: PageProps<"/[locale]/bible/[translation]">) {
  const { locale, translation } = await params;
  if (!/^[a-z0-9]{2,20}$/i.test(translation)) notFound();
  if (!getTranslation(translation)) return <TranslationUnavailable />;
  return redirect({ href: bibleRoutes.books, locale: locale as AppLocale });
}

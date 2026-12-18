import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PassageQuote } from "@/components/bible/curated-sections";
import { SocialPageHeader } from "@/components/social/page-header";
import type { AppLocale } from "@/i18n/routing";
import { collections } from "@/lib/bible/curated";
import { bibleRoutes } from "@/lib/bible/paths";
import { getDefaultTranslation } from "@/lib/bible/translations";
import { buildPageMetadata } from "@/lib/metadata";

export async function generateMetadata({ params }: PageProps<"/[locale]/bible/collections">): Promise<Metadata> {
  const { locale } = await params;
  return buildPageMetadata({ locale: locale as AppLocale, page: "bibleCollections", href: bibleRoutes.collections });
}

/** Verses on a theme, quoted from the default translation. */
export default async function CollectionsPage() {
  const t = await getTranslations("Bible.collections");
  return (
    <>
      <SocialPageHeader title={t("title")} description={t("description")} />
      <nav aria-label={t("themes")} className="mb-6">
        <ul className="flex flex-wrap gap-2">
          {collections.map(({ key }) => (
            <li key={key}>
              <a
                href={`#${key}`}
                className="inline-flex h-11 items-center rounded-full border border-line bg-white px-4 font-heading text-sm font-semibold text-slate transition-colors hover:text-navy"
              >
                {t(`items.${key}`)}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <div className="space-y-6">
        {collections.map(({ key, passages }) => (
          <section
            key={key}
            id={key}
            aria-labelledby={`${key}-title`}
            className="scroll-mt-24 rounded-2xl border border-line border-t-[3px] border-t-gold bg-white p-6 shadow-soft sm:p-8"
          >
            <h2 id={`${key}-title`} className="font-heading text-xl font-bold text-navy">
              {t(`items.${key}`)}
            </h2>
            <ul className="mt-5 divide-y divide-line [&>li]:py-5 [&>li:first-child]:pt-0 [&>li:last-child]:pb-0">
              {passages.map((passage) => (
                <li key={passage}>
                  <PassageQuote passage={passage} />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <p className="mt-6 text-sm text-slate">{getDefaultTranslation().attribution}</p>
    </>
  );
}

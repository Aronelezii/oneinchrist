import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ButtonLink } from "@/components/shared/button-link";
import { SocialPageHeader } from "@/components/social/page-header";
import { getLanguageName } from "@/lib/bible/languages";
import { bibleRoutes } from "@/lib/bible/paths";
import { passagePath } from "@/lib/bible/reference";
import { activeTranslations, plannedTranslationLanguages } from "@/lib/bible/translations";
import type { AppLocale } from "@/i18n/routing";
import { buildPageMetadata } from "@/lib/metadata";

export async function generateMetadata({ params }: PageProps<"/[locale]/bible/translations">): Promise<Metadata> {
  const { locale } = await params;
  return buildPageMetadata({ locale: locale as AppLocale, page: "bibleTranslations", href: bibleRoutes.translations });
}

export default async function TranslationsPage({ params }: PageProps<"/[locale]/bible/translations">) {
  const { locale } = await params;
  const t = await getTranslations("Bible.translations");
  return (
    <>
      <SocialPageHeader title={t("title")} description={t("description")} />
      <ul className="space-y-5">
        {activeTranslations.map((item) => {
          const rows = [
            { label: t("language"), value: getLanguageName(item.languageCode, locale) },
            { label: t("owner"), value: item.copyrightOwner ?? t("ownerNone") },
            { label: t("license"), value: item.license },
            { label: t("attribution"), value: item.attribution },
            {
              label: t("regions"),
              value: item.supportedRegions === "worldwide" ? t("worldwide") : item.supportedRegions,
            },
          ];
          return (
            <li key={item.id} className="rounded-2xl border border-line bg-white p-6 shadow-soft sm:p-8">
              <h2 className="font-heading text-xl font-bold text-navy">
                {item.name} <span className="font-semibold text-slate">({item.abbreviation})</span>
              </h2>
              <dl className="mt-5 grid gap-x-6 gap-y-4 sm:grid-cols-[9rem_1fr]">
                {rows.map((row) => (
                  <div key={row.label} className="contents">
                    <dt className="-mb-3 font-heading text-sm font-bold text-navy sm:mb-0">{row.label}</dt>
                    <dd className="leading-7 text-ink">{row.value}</dd>
                  </div>
                ))}
                <dt className="-mb-3 font-heading text-sm font-bold text-navy sm:mb-0">{t("source")}</dt>
                <dd>
                  <a href={item.sourceUrl} rel="noopener noreferrer" className="break-words text-blue underline underline-offset-4">
                    {item.sourceUrl}
                  </a>
                </dd>
              </dl>
              <ButtonLink href={passagePath(item.id, "JHN", 1)} size="default" arrow className="mt-6">
                {t("read", { abbreviation: item.abbreviation })}
              </ButtonLink>
            </li>
          );
        })}
      </ul>
      <section aria-labelledby="more-translations" className="mt-8">
        <h2 id="more-translations" className="font-heading text-lg font-bold text-navy">
          {t("moreTitle")}
        </h2>
        <p className="mt-2 max-w-2xl leading-7 text-slate">{t("moreText")}</p>
        <p className="mt-3 max-w-2xl leading-7 text-slate">
          {t("planned", {
            languages: new Intl.ListFormat(locale, { type: "conjunction" }).format(
              plannedTranslationLanguages.map((code) => getLanguageName(code, locale)),
            ),
          })}
        </p>
      </section>
    </>
  );
}

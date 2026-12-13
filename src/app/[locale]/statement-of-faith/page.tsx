import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { ButtonLink } from "@/components/shared/button-link";
import { Container } from "@/components/shared/container";
import { Notice } from "@/components/shared/notice";
import { PageHero } from "@/components/shared/page-hero";
import { References } from "@/components/shared/references";
import type { AppLocale } from "@/i18n/routing";
import { buildPageMetadata } from "@/lib/metadata";
import { routes } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[locale]/statement-of-faith">): Promise<Metadata> {
  const { locale } = await params;
  return buildPageMetadata({ locale: locale as AppLocale, page: "statementOfFaith", href: routes.statementOfFaith });
}

const articles = [
  "bible",
  "trinity",
  "jesus",
  "incarnation",
  "cross",
  "salvation",
  "spirit",
  "church",
  "discipleship",
  "return",
] as const;

export default function StatementOfFaithPage() {
  const t = useTranslations("Faith");
  const tDiscover = useTranslations("Discover");

  return (
    <>
      <PageHero eyebrow={t("hero.eyebrow")} title={t("hero.title")} description={t("hero.description")} />

      <div className="bg-canvas py-16 sm:py-20 lg:py-24">
        <Container className="max-w-4xl">
          <Notice title={t("draftNotice.title")}>{t("draftNotice.body")}</Notice>
          <p className="mt-12 font-serif text-xl leading-9 text-ink/85">{t("intro")}</p>

          <ol className="mt-12 space-y-4">
            {articles.map((key, i) => (
              <li key={key}>
                <article
                  id={key}
                  aria-labelledby={`${key}-title`}
                  className="grid scroll-mt-28 gap-4 rounded-2xl border border-line bg-white p-7 shadow-soft sm:grid-cols-[4rem_1fr] sm:p-9"
                >
                  <span className="font-heading text-2xl font-extrabold text-gold tabular-nums">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h2 id={`${key}-title`} className="text-2xl font-bold text-navy">
                      {t(`articles.${key}.title`)}
                    </h2>
                    <p className="mt-3 text-[1.0625rem] leading-8 text-ink/80">{t(`articles.${key}.body`)}</p>
                    <References
                      className="mt-4"
                      label={tDiscover("readThePassage")}
                      references={t(`articles.${key}.references`)}
                    />
                  </div>
                </article>
              </li>
            ))}
          </ol>

          <section aria-labelledby="differences-title" className="mt-14 rounded-2xl border border-dashed border-navy/20 p-8 sm:p-10">
            <h2 id="differences-title" className="text-2xl font-bold text-navy">
              {t("differences.title")}
            </h2>
            <p className="mt-3 text-[1.0625rem] leading-8 text-ink/80">{t("differences.body")}</p>
          </section>

          <div className="mt-14 flex flex-col items-start gap-6 rounded-2xl bg-navy-deep p-8 text-white sm:flex-row sm:items-center sm:justify-between sm:p-10">
            <div>
              <h2 className="text-2xl font-bold">{t("cta.title")}</h2>
              <p className="mt-2 text-white/70">{t("cta.description")}</p>
            </div>
            <ButtonLink href={routes.discoverJesus} variant="gold" arrow>
              {t("cta.button")}
            </ButtonLink>
          </div>
        </Container>
      </div>
    </>
  );
}

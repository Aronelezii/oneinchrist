import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { DiscoverArticle } from "@/components/discover/discover-article";
import { DiscoverToc } from "@/components/discover/discover-toc";
import { GospelSteps } from "@/components/discover/gospel-steps";
import { NextSteps } from "@/components/discover/next-steps";
import { Prayer, Reflection } from "@/components/discover/reflection-prayer";
import { ButtonLink } from "@/components/shared/button-link";
import { Container } from "@/components/shared/container";
import { PageHero } from "@/components/shared/page-hero";
import type { AppLocale } from "@/i18n/routing";
import { discoverSections } from "@/lib/discover";
import { buildPageMetadata } from "@/lib/metadata";
import { routes } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[locale]/discover-jesus">): Promise<Metadata> {
  const { locale } = await params;
  return buildPageMetadata({ locale: locale as AppLocale, page: "discoverJesus", href: routes.discoverJesus });
}

export default function DiscoverJesusPage() {
  const t = useTranslations("Discover");
  const tCommon = useTranslations("Common");

  return (
    <>
      <PageHero
        eyebrow={t("hero.eyebrow")}
        title={t("hero.title")}
        description={t("hero.description")}
        photo="discover"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
          <ButtonLink href="#before-you-begin" variant="gold" arrow>
            {t("hero.start")}
          </ButtonLink>
          <span className="text-sm text-white/60">{t("hero.readingTime")}</span>
        </div>
      </PageHero>

      <div className="bg-canvas py-16 sm:py-20 lg:py-24">
        <Container className="grid gap-12 lg:grid-cols-12 lg:gap-14">
          <aside className="hidden lg:col-span-4 lg:block xl:col-span-3">
            <div className="sticky top-28">
              <DiscoverToc />
            </div>
          </aside>

          <div className="mx-auto w-full max-w-3xl space-y-16 lg:col-span-8 xl:col-span-8 xl:col-start-5">
            <section id="before-you-begin" aria-labelledby="intro-title" className="scroll-mt-28">
              <h2 id="intro-title" className="text-2xl font-extrabold text-navy">
                {t("intro.title")}
              </h2>
              <p className="mt-4 font-serif text-xl leading-9 text-ink/85">{t("intro.body")}</p>
            </section>

            <GospelSteps />

            <div className="space-y-14">
              {discoverSections.map((s, i) => (
                <DiscoverArticle key={s.key} sectionKey={s.key} slug={s.slug} number={i + 1} />
              ))}
            </div>

            <Reflection />
            <Prayer startLabel={t("start")} />
            <NextSteps />

            <p className="border-t border-line pt-6 text-sm text-slate">
              {tCommon("scriptureAttribution")}
            </p>
          </div>
        </Container>
      </div>
    </>
  );
}

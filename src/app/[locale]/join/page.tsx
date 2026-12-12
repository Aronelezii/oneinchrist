import { BookMarked, Church, Share2, UsersRound } from "lucide-react";
import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { ButtonLink } from "@/components/shared/button-link";
import { Container } from "@/components/shared/container";
import { Notice } from "@/components/shared/notice";
import { PageHero } from "@/components/shared/page-hero";
import { Section } from "@/components/shared/section";
import { SectionHeading } from "@/components/shared/section-heading";
import type { AppLocale } from "@/i18n/routing";
import { buildPageMetadata } from "@/lib/metadata";
import { routes } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[locale]/join">): Promise<Metadata> {
  const { locale } = await params;
  return buildPageMetadata({ locale: locale as AppLocale, page: "join", href: routes.join });
}

const features = [
  { key: "profile", icon: BookMarked },
  { key: "community", icon: UsersRound },
  { key: "share", icon: Share2 },
  { key: "churches", icon: Church },
] as const;

export default function JoinPage() {
  const t = useTranslations("Join");
  const tNav = useTranslations("Navigation");

  return (
    <>
      <PageHero eyebrow={t("hero.eyebrow")} title={t("hero.title")} description={t("hero.description")} photo="hero" />

      <Section tone="canvas">
        <Container>
          <div id="sign-in" className="scroll-mt-28">
            <Notice title={tNav("signIn")} role="status">
              {t("signInNote")}
            </Notice>
          </div>

          <SectionHeading title={t("whatsComing.title")} className="mt-16" />
          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {features.map(({ key, icon: Icon }) => (
              <li key={key} className="rounded-3xl border border-line bg-white p-7 shadow-soft">
                <Icon aria-hidden="true" className="size-6 text-blue" />
                <h3 className="mt-5 text-lg font-bold text-navy">{t(`whatsComing.items.${key}.title`)}</h3>
                <p className="mt-2 leading-7 text-slate">{t(`whatsComing.items.${key}.description`)}</p>
              </li>
            ))}
          </ul>

          <div className="mt-16 rounded-3xl bg-white p-8 shadow-soft sm:p-10">
            <h2 className="text-2xl font-extrabold text-navy">{t("meanwhile.title")}</h2>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <ButtonLink href={routes.discoverJesus} arrow>
                {t("meanwhile.discover")}
              </ButtonLink>
              <ButtonLink href={routes.mission} variant="outline">
                {t("meanwhile.mission")}
              </ButtonLink>
              <ButtonLink href={routes.statementOfFaith} variant="outline">
                {t("meanwhile.faith")}
              </ButtonLink>
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}

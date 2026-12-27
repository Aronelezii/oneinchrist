import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { LogoIllustration } from "@/components/brand/logo-mark";
import { ButtonLink } from "@/components/shared/button-link";
import { Container } from "@/components/shared/container";
import { Verse } from "@/components/shared/verse";
import { divisions } from "@/config/divisions";
import { routes } from "@/config/routes";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function HomePage() {
  const t = useTranslations("Home");

  return (
    <>
      <Container className="grid items-center gap-12 py-14 sm:py-20 lg:grid-cols-[1.15fr_1fr] lg:gap-16 lg:py-24">
        <div>
          <h1 className="text-display">{t("title")}</h1>
          <p className="mt-6 max-w-xl text-body-lg text-ink-muted">{t("intro")}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href={routes.public.divisions} size="lg">
              {t("primaryAction")}
            </ButtonLink>
            <ButtonLink href={routes.platform.home} size="lg" variant="outline">
              {t("secondaryAction")}
            </ButtonLink>
          </div>
        </div>
        <LogoIllustration className="mx-auto w-full max-w-72 sm:max-w-sm lg:max-w-none" />
      </Container>

      <section id="vision" className="on-dark bg-forest text-on-dark">
        <Container className="grid gap-10 py-16 sm:py-20 lg:grid-cols-[1.6fr_1fr] lg:gap-16">
          <div>
            <h2 className="text-body font-medium text-sage">{t("vision.title")}</h2>
            <p className="mt-4 text-heading-1 text-balance">{t("vision.body")}</p>
          </div>
          <Verse className="self-end border-line-dark lg:border-s lg:ps-10" referenceClassName="text-on-dark-muted" />
        </Container>
      </section>

      <section id="divisions">
        <Container className="py-16 sm:py-24">
          <h2 className="text-heading-1">{t("divisions.title")}</h2>
          <p className="mt-3 text-body-lg text-ink-muted">{t("divisions.intro")}</p>
          <ul className="mt-10 grid gap-x-16 md:grid-cols-2">
            {divisions.map(({ key, icon: Icon }) => (
              <li key={key} className="flex gap-5 border-t py-6">
                <Icon aria-hidden="true" strokeWidth={1.75} className="mt-0.5 size-6 shrink-0 text-primary" />
                <div>
                  <h3 className="text-heading-3">{t(`divisions.items.${key}.title`)}</h3>
                  <p className="mt-1 text-ink-muted">{t(`divisions.items.${key}.description`)}</p>
                </div>
              </li>
            ))}
          </ul>
        </Container>
      </section>
    </>
  );
}

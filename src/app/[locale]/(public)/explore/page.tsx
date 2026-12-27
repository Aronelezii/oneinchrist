import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { ButtonLink } from "@/components/shared/button-link";
import { Container } from "@/components/shared/container";
import { divisions } from "@/config/divisions";
import { routes } from "@/config/routes";
import { DivisionPanel } from "@/features/website/explore/division-panel";
import { Journey } from "@/features/website/explore/journey";
import { createPageMetadata } from "@/lib/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Explore");
  return createPageMetadata({ title: t("metaTitle"), description: t("metaDescription"), path: routes.public.explore });
}

export default function ExplorePage() {
  const t = useTranslations("Explore");
  const tDivisions = useTranslations("Divisions");

  return (
    <>
      <Container className="grid gap-12 py-16 sm:py-24 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
        <div>
          <h1 className="text-display">{t("title")}</h1>
          <p className="mt-6 max-w-xl text-body-lg text-ink-muted">{t("intro")}</p>
          <p className="mt-6 text-body-sm text-ink-muted">{t("status")}</p>
        </div>
        <nav aria-label={t("indexLabel")} className="self-end">
          <ul className="grid gap-x-10 border-b sm:grid-cols-2">
            {divisions.map(({ key, icon: Icon }) => (
              <li key={key} className="border-t">
                <a href={`#${key}`} className="flex min-h-14 items-center gap-3.5 py-2 font-medium transition-colors hover:text-primary">
                  <Icon aria-hidden="true" strokeWidth={1.75} className="size-5 shrink-0 text-primary" />
                  {tDivisions(`items.${key}.title`)}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </Container>

      {divisions.map((division) => (
        <DivisionPanel key={division.key} division={division} />
      ))}

      <Journey />

      <section className="border-t">
        <Container className="flex flex-wrap items-end justify-between gap-8 py-20 sm:py-24">
          <div>
            <h2 className="text-heading-1">{t("closing.title")}</h2>
            <p className="mt-3 text-body-lg text-ink-muted">{t("closing.body")}</p>
          </div>
          <ButtonLink href={routes.public.contact} size="lg" variant="outline">
            {t("closing.action")}
          </ButtonLink>
        </Container>
      </section>
    </>
  );
}

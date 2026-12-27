import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { ArrowLink } from "@/components/shared/arrow-link";
import { ButtonLink } from "@/components/shared/button-link";
import { Container } from "@/components/shared/container";
import { Photo } from "@/components/shared/photo";
import { Verse, type VerseName } from "@/components/shared/verse";
import { routes } from "@/config/routes";
import { values } from "@/features/website/values";
import { createPageMetadata } from "@/lib/metadata";

const statements = ["mission", "vision", "purpose"] as const;

const commitments = [
  { key: "gospel", verse: "gospel" },
  { key: "unity", verse: "bond" },
  { key: "discipleship", verse: "rooted" },
  { key: "serving", verse: "serve" },
  { key: "love", verse: "love" },
] as const satisfies { key: string; verse: VerseName }[];

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Mission");
  return createPageMetadata({ title: t("metaTitle"), description: t("metaDescription"), path: routes.public.mission });
}

export default function MissionPage() {
  const t = useTranslations("Mission");
  const tValues = useTranslations("Values");

  return (
    <>
      <div className="on-dark bg-forest text-on-dark">
        <Container className="grid gap-12 py-20 sm:py-28 lg:grid-cols-[1.4fr_1fr] lg:gap-20">
          <div>
            <h1 className="text-display">{t("title")}</h1>
            <p className="mt-6 max-w-xl text-body-lg text-on-dark-muted">{t("intro")}</p>
          </div>
          <Verse
            name="unityFull"
            className="self-end border-t border-line-dark pt-8 lg:border-s lg:border-t-0 lg:ps-10 lg:pt-0"
            referenceClassName="text-on-dark-muted"
          />
        </Container>
      </div>

      <Container className="py-20 sm:py-28">
        <div className="grid gap-16 sm:gap-20">
          {statements.map((key) => (
            <section key={key} className="reveal grid gap-3 lg:grid-cols-[1fr_3fr] lg:gap-10">
              <h2 className="text-heading-3 text-primary lg:pt-2">{t(`statements.${key}.title`)}</h2>
              <p className="text-title text-balance">{t(`statements.${key}.body`)}</p>
            </section>
          ))}
        </div>
      </Container>

      <Photo id="armsAround" sizes="100vw" className="aspect-4/3 sm:aspect-21/9 xl:aspect-auto xl:h-160" />

      <section className="bg-surface">
        <Container className="py-20 sm:py-28">
          <h2 className="text-title">{t("commitments.title")}</h2>
          <ul className="mt-12">
            {commitments.map(({ key, verse }) => (
              <li key={key} className="reveal grid gap-8 border-t py-10 sm:py-14 lg:grid-cols-2 lg:gap-20">
                <div>
                  <h3 className="text-heading-1">{t(`commitments.items.${key}.title`)}</h3>
                  <p className="mt-4 max-w-xl text-body-lg text-ink-muted">{t(`commitments.items.${key}.body`)}</p>
                </div>
                <Verse name={verse} textClassName="text-forest" referenceClassName="text-ink-muted" className="lg:pt-1.5" />
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section className="bg-sage-soft text-forest">
        <Container className="py-20 sm:py-24">
          <h2 className="text-body-lg">{t("values.title")}</h2>
          <ul className="mt-6 grid gap-x-10 gap-y-3 text-heading-1 md:grid-cols-2">
            {values.map((key) => (
              <li key={key}>{tValues(`${key}.title`)}</li>
            ))}
          </ul>
          <ArrowLink href={`${routes.public.about}#values`} className="mt-8">
            {t("values.action")}
          </ArrowLink>
        </Container>
      </section>

      <section>
        <Container className="flex flex-wrap items-end justify-between gap-8 py-20 sm:py-28">
          <div>
            <h2 className="text-title">{t("closing.title")}</h2>
            <p className="mt-4 max-w-xl text-body-lg text-ink-muted">{t("closing.body")}</p>
          </div>
          <ButtonLink href={routes.public.explore} size="lg">
            {t("closing.action")}
          </ButtonLink>
        </Container>
      </section>
    </>
  );
}

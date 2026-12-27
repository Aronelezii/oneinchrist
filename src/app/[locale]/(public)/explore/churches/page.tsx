import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { ButtonLink } from "@/components/shared/button-link";
import { Container } from "@/components/shared/container";
import { Photo } from "@/components/shared/photo";
import { Verse } from "@/components/shared/verse";
import { routes } from "@/config/routes";
import { DivisionClosing } from "@/features/website/divisions/division-closing";
import { createPageMetadata } from "@/lib/metadata";

const forLeaders = ["ministry", "organizations", "collaboration"] as const;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Churches");
  return createPageMetadata({ title: t("metaTitle"), description: t("metaDescription"), path: routes.public.churches });
}

export default function ChurchesPage() {
  const t = useTranslations("Churches");
  return (
    <>
      <div className="grid lg:min-h-168 lg:grid-cols-[1fr_1.25fr]">
        <Photo
          id="churchBuilding"
          eager
          sizes="(min-width: 64rem) 45vw, 100vw"
          className="aspect-4/3 max-lg:order-last lg:aspect-auto"
          imageClassName="max-lg:object-[50%_35%]!"
        />
        <div className="flex max-w-3xl flex-col justify-center px-5 py-16 sm:px-8 sm:py-20 lg:px-16 xl:px-24">
          <h1 className="text-display">{t("title")}</h1>
          <p className="mt-6 max-w-xl text-body-lg text-ink-muted">{t("intro")}</p>
          <ButtonLink href={`${routes.public.churches}#plans`} size="lg" className="mt-8 self-start">
            {t("action")}
          </ButtonLink>
          <p className="mt-4 text-body-sm text-ink-muted">{t("status")}</p>
        </div>
      </div>

      <section className="on-dark bg-forest text-on-dark">
        <Container width="content" className="py-20 text-center sm:py-28">
          <Verse name="body" textClassName="text-heading-1 leading-snug" referenceClassName="mt-5 text-on-dark-muted" />
          <p className="mx-auto mt-10 max-w-xl text-body-lg">{t("purpose")}</p>
        </Container>
      </section>

      <Container id="plans" className="grid gap-16 py-20 sm:py-28 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
        <section className="self-start rounded-lg bg-sage-soft p-8 text-forest sm:p-11">
          <h2 className="text-body-lg">{t("audiences.people.title")}</h2>
          <h3 className="mt-6 text-heading-1">{t("audiences.people.features.discovery.title")}</h3>
          <p className="mt-3 text-body-lg">{t("audiences.people.features.discovery.body")}</p>
        </section>
        <section>
          <h2 className="text-body-lg text-ink-muted">{t("audiences.churches.title")}</h2>
          <ul className="mt-6">
            {forLeaders.map((key) => (
              <li key={key} className="reveal border-t py-8">
                <h3 className="text-heading-1">{t(`audiences.churches.features.${key}.title`)}</h3>
                <p className="mt-3 max-w-xl text-body-lg text-ink-muted">{t(`audiences.churches.features.${key}.body`)}</p>
              </li>
            ))}
          </ul>
        </section>
      </Container>

      <Photo id="armsAround" sizes="100vw" className="aspect-4/3 sm:aspect-21/9 xl:aspect-auto xl:h-144" />

      <DivisionClosing
        title={t("closing.title")}
        links={[
          { division: "missions", text: t("closing.links.missions") },
          { division: "media", text: t("closing.links.media") },
        ]}
      />
    </>
  );
}

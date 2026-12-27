import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { ButtonLink } from "@/components/shared/button-link";
import { Container } from "@/components/shared/container";
import { Photo } from "@/components/shared/photo";
import { routes } from "@/config/routes";
import { PhotoCredits } from "@/features/website/photo-credits";
import { values } from "@/features/website/values";
import { createPageMetadata } from "@/lib/metadata";

const differences = ["together", "church", "attention", "nations"] as const;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("About");
  return createPageMetadata({ title: t("metaTitle"), description: t("metaDescription"), path: routes.public.about });
}

export default function AboutPage() {
  const t = useTranslations("About");
  const tValues = useTranslations("Values");

  return (
    <>
      <Container className="pt-16 sm:pt-24">
        <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr] lg:items-end lg:gap-16">
          <h1 className="text-display">{t("title")}</h1>
          <p className="max-w-xl text-body-lg text-ink-muted">{t("intro")}</p>
        </div>
        <Photo
          id="congregation"
          eager
          sizes="(min-width: 80rem) 76rem, 100vw"
          className="mt-12 aspect-4/3 rounded-lg sm:mt-16 sm:aspect-21/9"
        />
      </Container>

      <section>
        <Container className="grid gap-6 py-20 sm:py-28 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
          <h2 className="text-heading-1">{t("why.title")}</h2>
          <div className="max-w-reading text-body-lg">
            <p>{t("why.first")}</p>
            <p className="my-9 text-title text-primary">{t("why.second")}</p>
            <p>{t("why.third")}</p>
          </div>
        </Container>
      </section>

      <div className="grid lg:grid-cols-2">
        <section className="on-dark bg-forest text-on-dark">
          <div className="mx-auto max-w-page px-5 py-16 sm:px-8 sm:py-24 lg:max-w-160 lg:me-0 lg:pe-16">
            <h2 className="text-body-lg text-sage">{t("vision.title")}</h2>
            <p className="mt-4 text-heading-1 text-balance">{t("vision.body")}</p>
          </div>
        </section>
        <section className="bg-sage text-forest">
          <div className="mx-auto max-w-page px-5 py-16 sm:px-8 sm:py-24 lg:max-w-160 lg:ms-0 lg:ps-16">
            <h2 className="text-body-lg">{t("mission.title")}</h2>
            <p className="mt-4 text-heading-1 text-balance">{t("mission.body")}</p>
          </div>
        </section>
      </div>

      <section id="values">
        <Container className="py-20 sm:py-28">
          <h2 className="text-title">{t("values.title")}</h2>
          <p className="mt-4 max-w-xl text-body-lg text-ink-muted">{t("values.intro")}</p>
          <dl className="mt-12 border-b">
            {values.map((key) => (
              <div key={key} className="reveal grid gap-x-16 gap-y-1.5 border-t py-6 md:grid-cols-[1fr_1.6fr] md:items-baseline">
                <dt className="text-heading-2">{tValues(`${key}.title`)}</dt>
                <dd className="max-w-xl text-body-lg text-ink-muted">{tValues(`${key}.description`)}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      <section className="bg-surface">
        <Container className="grid gap-12 py-20 sm:py-28 lg:grid-cols-[1fr_1.3fr] lg:gap-20">
          <Photo
            id="handsRaised"
            sizes="(min-width: 64rem) 32rem, 100vw"
            className="aspect-square rounded-lg lg:sticky lg:top-28 lg:aspect-3/4 lg:self-start"
          />
          <div className="lg:py-8">
            <h2 className="text-title">{t("different.title")}</h2>
            <ul className="mt-10 grid gap-10">
              {differences.map((key) => (
                <li key={key} className="reveal max-w-xl">
                  <h3 className="text-heading-2">{t(`different.items.${key}.title`)}</h3>
                  <p className="mt-2 text-body-lg text-ink-muted">{t(`different.items.${key}.body`)}</p>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      <section>
        <Container className="py-20 sm:py-28">
          <h2 className="text-title">{t("future.title")}</h2>
          <p className="mt-8 max-w-content text-heading-2 font-normal tracking-normal">{t("future.first")}</p>
          <p className="mt-6 max-w-reading text-body-lg text-ink-muted">{t("future.second")}</p>
          <ButtonLink href={routes.public.mission} size="lg" className="mt-9">
            {t("future.action")}
          </ButtonLink>
        </Container>
      </section>

      <PhotoCredits />
    </>
  );
}

import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { Container } from "@/components/shared/container";
import { Photo } from "@/components/shared/photo";
import { routes } from "@/config/routes";
import { BookPage } from "@/features/website/divisions/book-page";
import { DivisionClosing } from "@/features/website/divisions/division-closing";
import { createPageMetadata } from "@/lib/metadata";

const growth = ["devotionals", "growth", "together"] as const;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Bible");
  return createPageMetadata({ title: t("metaTitle"), description: t("metaDescription"), path: routes.public.bible });
}

export default function BiblePage() {
  const t = useTranslations("Bible");
  return (
    <>
      <div className="on-dark grid bg-forest text-on-dark lg:min-h-160 lg:grid-cols-2">
        <div className="mx-auto flex w-full max-w-page flex-col justify-center px-5 py-16 sm:px-8 sm:py-24 lg:me-0 lg:max-w-160 lg:pe-16">
          <h1 className="text-display">{t("title")}</h1>
          <p className="mt-6 max-w-lg text-body-lg text-on-dark-muted">{t("intro")}</p>
        </div>
        <Photo id="foldedHands" eager sizes="(min-width: 64rem) 50vw, 100vw" className="aspect-3/2 lg:aspect-auto" />
      </div>

      <section className="bg-surface-muted">
        <Container className="grid items-center gap-12 py-20 sm:py-28 lg:grid-cols-[1fr_1.25fr] lg:gap-20">
          <div>
            <h2 className="text-title">{t("sample.title")}</h2>
            <p className="mt-5 text-body-lg text-ink-muted">{t("sample.body")}</p>
          </div>
          <BookPage className="reveal" />
        </Container>
      </section>

      <Container className="grid gap-12 py-20 sm:py-28 md:grid-cols-2 md:gap-20">
        <section>
          <h2 className="text-heading-1">{t("features.scripture.title")}</h2>
          <p className="mt-3 text-body-lg text-ink-muted">{t("features.scripture.body")}</p>
        </section>
        <section>
          <h2 className="text-heading-1">{t("features.reading.title")}</h2>
          <p className="mt-3 text-body-lg text-ink-muted">{t("features.reading.body")}</p>
        </section>
      </Container>

      <section id="growth" className="bg-sage text-forest">
        <Container className="grid gap-12 py-20 sm:py-28 lg:grid-cols-[1fr_1.2fr] lg:gap-20">
          <Photo
            id="journal"
            sizes="(min-width: 64rem) 34rem, 100vw"
            className="aspect-square rounded-lg lg:aspect-auto lg:min-h-144"
          />
          <div className="self-center">
            <h2 className="text-title">{t("growth.title")}</h2>
            <p className="mt-5 max-w-xl text-body-lg">{t("growth.intro")}</p>
            <ul className="mt-10 grid gap-7">
              {growth.map((key) => (
                <li key={key} className="border-t border-forest/30 pt-5">
                  <h3 className="text-heading-3">{t(`growth.items.${key}.title`)}</h3>
                  <p className="mt-1.5 max-w-xl">{t(`growth.items.${key}.body`)}</p>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      <DivisionClosing
        title={t("closing.title")}
        links={[
          { division: "community", text: t("closing.links.community") },
          { division: "media", text: t("closing.links.media") },
        ]}
      />
    </>
  );
}

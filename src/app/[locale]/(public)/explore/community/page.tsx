import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { Container } from "@/components/shared/container";
import { Photo } from "@/components/shared/photo";
import { routes } from "@/config/routes";
import { DivisionClosing } from "@/features/website/divisions/division-closing";
import { PurposeStatement } from "@/features/website/divisions/purpose-statement";
import { createPageMetadata } from "@/lib/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Community");
  return createPageMetadata({ title: t("metaTitle"), description: t("metaDescription"), path: routes.public.community });
}

export default function CommunityPage() {
  const t = useTranslations("Community");
  return (
    <>
      <div className="on-dark relative isolate flex min-h-128 items-end bg-forest text-on-dark lg:min-h-168">
        <Photo id="friends" eager sizes="100vw" className="absolute inset-0 -z-20" />
        <div className="absolute inset-0 -z-10 bg-linear-to-t from-forest via-forest/70 via-45% to-transparent" />
        <Container className="pt-56 pb-14 sm:pb-20">
          <h1 className="max-w-4xl text-display">{t("title")}</h1>
          <p className="mt-5 max-w-xl text-body-lg">{t("intro")}</p>
        </Container>
      </div>

      <PurposeStatement text={t("purpose")} verse="burdens" />

      <Container className="grid gap-6 pb-20 sm:pb-28 lg:grid-cols-2 lg:gap-8">
        <div className="grid content-start gap-6 lg:gap-8">
          <section className="reveal">
            <Photo id="cafe" sizes="(min-width: 64rem) 38rem, 100vw" className="aspect-4/3 rounded-lg" />
            <div className="py-7 lg:pe-10">
              <h2 className="text-heading-1">{t("features.connection.title")}</h2>
              <p className="mt-3 text-body-lg text-ink-muted">{t("features.connection.body")}</p>
            </div>
          </section>
          <section className="reveal rounded-lg bg-sage-soft p-8 text-forest sm:p-12">
            <h2 className="text-heading-1">{t("features.prayer.title")}</h2>
            <p className="mt-3 text-body-lg">{t("features.prayer.body")}</p>
          </section>
        </div>
        <div className="grid content-start gap-6 lg:gap-8 lg:pt-32">
          <section className="reveal rounded-lg bg-forest p-8 text-on-dark sm:p-12">
            <h2 className="text-heading-1">{t("features.testimonies.title")}</h2>
            <p className="mt-3 text-body-lg text-on-dark-muted">{t("features.testimonies.body")}</p>
          </section>
          <section className="reveal">
            <Photo id="studyTable" sizes="(min-width: 64rem) 38rem, 100vw" className="aspect-4/3 rounded-lg" />
            <div className="py-7 lg:pe-10">
              <h2 className="text-heading-1">{t("features.fellowship.title")}</h2>
              <p className="mt-3 text-body-lg text-ink-muted">{t("features.fellowship.body")}</p>
            </div>
          </section>
        </div>
      </Container>

      <DivisionClosing
        title={t("closing.title")}
        links={[
          { division: "bible", text: t("closing.links.bible") },
          { division: "missions", text: t("closing.links.missions") },
        ]}
      />
    </>
  );
}

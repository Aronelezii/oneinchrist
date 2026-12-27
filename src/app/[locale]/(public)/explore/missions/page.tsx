import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { Container } from "@/components/shared/container";
import { Photo } from "@/components/shared/photo";
import { Verse } from "@/components/shared/verse";
import { routes } from "@/config/routes";
import { DivisionClosing } from "@/features/website/divisions/division-closing";
import { OutwardRings } from "@/features/website/divisions/outward-rings";
import { createPageMetadata } from "@/lib/metadata";

const features = ["opportunities", "volunteering", "partnerships", "outreach"] as const;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Missions");
  return createPageMetadata({ title: t("metaTitle"), description: t("metaDescription"), path: routes.public.missions });
}

export default function MissionsPage() {
  const t = useTranslations("Missions");
  return (
    <>
      <Container className="grid gap-12 py-12 sm:py-16 lg:grid-cols-[1.4fr_1fr] lg:gap-16">
        <Photo id="painting" eager sizes="(min-width: 64rem) 44rem, 100vw" className="aspect-4/3 rounded-lg lg:aspect-auto lg:min-h-144" />
        <div className="self-center max-lg:order-first">
          <h1 className="text-display lg:text-title xl:text-display">{t("title")}</h1>
          <p className="mt-6 max-w-xl text-body-lg text-ink-muted">{t("intro")}</p>
        </div>
      </Container>

      <section className="bg-surface">
        <Container className="grid gap-14 py-20 sm:py-28 lg:grid-cols-2 lg:items-center lg:gap-20">
          <div>
            <h2 className="text-title">{t("rings.title")}</h2>
            <p className="mt-5 max-w-xl text-body-lg text-ink-muted">{t("rings.body")}</p>
            <Verse name="witnesses" className="mt-10 border-t pt-8" textClassName="text-forest" referenceClassName="text-ink-muted" />
          </div>
          <OutwardRings className="reveal mx-auto w-full max-w-lg" />
        </Container>
      </section>

      <Container className="grid gap-x-10 gap-y-12 py-20 sm:grid-cols-2 sm:py-28 lg:grid-cols-[1.35fr_1fr_1fr]">
        <Photo
          id="volunteers"
          sizes="(min-width: 64rem) 32rem, 100vw"
          className="aspect-4/3 rounded-lg sm:col-span-2 lg:col-span-1 lg:row-span-2 lg:aspect-auto"
        />
        {features.map((key) => (
          <section key={key} className="border-t-2 border-primary pt-5">
            <h2 className="text-heading-2">{t(`features.${key}.title`)}</h2>
            <p className="mt-3 text-ink-muted">{t(`features.${key}.body`)}</p>
          </section>
        ))}
      </Container>

      <DivisionClosing
        title={t("closing.title")}
        links={[
          { division: "churches", text: t("closing.links.churches") },
          { division: "community", text: t("closing.links.community") },
        ]}
      />
    </>
  );
}

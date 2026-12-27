import { BookOpenText, Headphones, Mic, Play } from "lucide-react";
import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { Container } from "@/components/shared/container";
import { Photo } from "@/components/shared/photo";
import { routes } from "@/config/routes";
import { DivisionClosing } from "@/features/website/divisions/division-closing";
import { PurposeStatement } from "@/features/website/divisions/purpose-statement";
import { SoundWave } from "@/features/website/divisions/sound-wave";
import { createPageMetadata } from "@/lib/metadata";

const features = [
  { key: "sermons", icon: Mic },
  { key: "podcasts", icon: Headphones },
  { key: "videos", icon: Play },
  { key: "resources", icon: BookOpenText },
] as const;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Media");
  return createPageMetadata({ title: t("metaTitle"), description: t("metaDescription"), path: routes.public.media });
}

export default function MediaPage() {
  const t = useTranslations("Media");
  return (
    <>
      <div className="bg-sage text-forest">
        <Container className="pt-16 sm:pt-24">
          <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr] lg:items-end lg:gap-16">
            <h1 className="text-display whitespace-pre-line">{t("title")}</h1>
            <p className="max-w-xl text-body-lg">{t("intro")}</p>
          </div>
          {/* Upright, wide and square: a phone, a screen and a podcast cover. */}
          <div className="mt-14 flex items-end gap-3 sm:mt-20 sm:gap-5">
            <Photo id="filming" eager sizes="(min-width: 80rem) 17rem, 23vw" className="aspect-9/16 flex-[9] rounded-t-lg" />
            <Photo id="singing" eager sizes="(min-width: 80rem) 42rem, 55vw" className="aspect-4/3 flex-[22] rounded-t-lg" />
            <div className="flex aspect-square flex-[11] items-center rounded-t-lg bg-forest px-3 text-sage sm:px-8">
              <SoundWave className="w-full" />
            </div>
          </div>
        </Container>
      </div>

      <PurposeStatement text={t("purpose")} verse="hearing" />

      <Container className="grid gap-x-16 pb-20 sm:pb-28 md:grid-cols-2">
        {features.map(({ key, icon: Icon }) => (
          <section key={key} className="reveal flex gap-6 border-t py-10 sm:gap-8">
            <Icon aria-hidden="true" strokeWidth={1.5} className="mt-1 size-8 shrink-0 text-primary" />
            <div>
              <h2 className="text-heading-1">{t(`features.${key}.title`)}</h2>
              <p className="mt-3 text-body-lg text-ink-muted">{t(`features.${key}.body`)}</p>
            </div>
          </section>
        ))}
      </Container>

      <DivisionClosing
        title={t("closing.title")}
        links={[
          { division: "bible", text: t("closing.links.bible") },
          { division: "churches", text: t("closing.links.churches") },
        ]}
      />
    </>
  );
}

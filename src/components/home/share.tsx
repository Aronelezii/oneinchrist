import { BookOpenText, Heart, Library, Mail, MessageSquareQuote } from "lucide-react";
import { useTranslations } from "next-intl";
import { ButtonLink } from "@/components/shared/button-link";
import { Container } from "@/components/shared/container";
import { Photo } from "@/components/shared/photo";
import { ScriptureQuote } from "@/components/shared/scripture-quote";
import { Section } from "@/components/shared/section";
import { SectionHeading } from "@/components/shared/section-heading";
import { routes } from "@/lib/site";

const items = [
  { key: "verses", icon: BookOpenText },
  { key: "testimonies", icon: MessageSquareQuote },
  { key: "gospel", icon: Heart },
  { key: "resources", icon: Library },
  { key: "invitations", icon: Mail },
] as const;

export function ShareSection() {
  const t = useTranslations("Home.share");

  return (
    <Section tone="navy" aria-labelledby="share-title" className="overflow-hidden">
      <div aria-hidden="true" className="absolute inset-0 bg-grain opacity-50" />
      <div
        aria-hidden="true"
        className="absolute top-1/2 -right-40 size-[36rem] -translate-y-1/2 rounded-full bg-blue/30 blur-3xl"
      />
      <Container className="relative grid gap-14 lg:grid-cols-12 lg:items-center lg:gap-16">
        <div className="lg:col-span-6">
          <SectionHeading
            id="share-title"
            tone="light"
            eyebrow={t("eyebrow")}
            title={t("title")}
            description={t("description")}
          />
          <ul className="mt-10 space-y-1">
            {items.map(({ key, icon: Icon }) => (
              <li
                key={key}
                className="flex items-center gap-4 border-b border-white/10 py-4 last:border-b-0"
              >
                <span className="flex size-10 items-center justify-center rounded-xl bg-white/5 text-gold ring-1 ring-white/10">
                  <Icon aria-hidden="true" className="size-5" />
                </span>
                <span className="font-heading text-lg font-semibold">{t(`items.${key}`)}</span>
              </li>
            ))}
          </ul>
          <ButtonLink href={routes.mission} variant="gold" arrow className="mt-10">
            {t("cta")}
          </ButtonLink>
        </div>

        <div className="relative lg:col-span-6">
          <Photo
            id="share"
            sizes="(min-width: 1024px) 46vw, 92vw"
            className="aspect-[4/3] rounded-[2rem] ring-1 ring-white/10 lg:aspect-[4/5]"
          />
          <div className="absolute -bottom-6 left-6 right-6 rounded-2xl bg-white p-6 text-ink shadow-2xl sm:left-auto sm:-right-4 sm:w-80 lg:-left-10 lg:right-auto">
            <ScriptureQuote verse="john3_16" />
          </div>
        </div>
      </Container>
    </Section>
  );
}

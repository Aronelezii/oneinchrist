import { BookMarked, HeartHandshake, Scale, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { ButtonLink } from "@/components/shared/button-link";
import { Container } from "@/components/shared/container";
import { CtaBand } from "@/components/shared/cta-band";
import { PageHero } from "@/components/shared/page-hero";
import { Photo } from "@/components/shared/photo";
import { References } from "@/components/shared/references";
import { Section } from "@/components/shared/section";
import { SectionHeading } from "@/components/shared/section-heading";
import type { AppLocale } from "@/i18n/routing";
import type { PhotoId } from "@/lib/images";
import { buildPageMetadata } from "@/lib/metadata";
import { routes } from "@/lib/site";
import { cn } from "@/lib/utils";

export async function generateMetadata({ params }: PageProps<"/[locale]/mission">): Promise<Metadata> {
  const { locale } = await params;
  return buildPageMetadata({ locale: locale as AppLocale, page: "mission", href: routes.mission });
}

const pillars: { key: "connect" | "grow" | "reach" | "serve"; photo: PhotoId; href: string }[] = [
  { key: "connect", photo: "community", href: routes.community },
  { key: "grow", photo: "bibleCoffee", href: routes.grow },
  { key: "reach", photo: "share", href: routes.discoverJesus },
  { key: "serve", photo: "serve", href: routes.churches },
];

const principles = [
  { key: "scripture", icon: BookMarked },
  { key: "people", icon: HeartHandshake },
  { key: "unity", icon: Scale },
  { key: "honesty", icon: ShieldCheck },
] as const;

export default function MissionPage() {
  const t = useTranslations("Mission");
  const tDiscover = useTranslations("Discover");

  return (
    <>
      <PageHero
        eyebrow={t("hero.eyebrow")}
        title={t("hero.title")}
        description={t("hero.description")}
        photo="mission"
      />

      <Section tone="white" spacing="compact">
        <Container>
          <p className="mx-auto max-w-4xl text-center font-serif text-2xl leading-10 text-navy sm:text-3xl sm:leading-[1.45]">
            “{t("statement")}”
          </p>
        </Container>
      </Section>

      <Section tone="canvas">
        <Container className="space-y-20 lg:space-y-28">
          {pillars.map(({ key, photo, href }, i) => (
            <article
              key={key}
              id={key}
              aria-labelledby={`${key}-title`}
              className="grid scroll-mt-28 gap-10 lg:grid-cols-12 lg:items-center lg:gap-16"
            >
              <Photo
                id={photo}
                sizes="(min-width: 1024px) 45vw, 92vw"
                className={cn(
                  "aspect-[4/3] rounded-2xl shadow-lift lg:col-span-6",
                  i % 2 === 1 && "lg:order-2",
                )}
              />
              <div className="lg:col-span-6">
                <p className="flex items-baseline gap-4">
                  <span className="font-heading text-5xl font-extrabold text-gold/70">{t(`pillars.${key}.number`)}</span>
                  <span className="text-eyebrow text-blue">{t(`pillars.${key}.name`)}</span>
                </p>
                <h2 id={`${key}-title`} className="mt-2 text-3xl font-extrabold text-navy sm:text-4xl">
                  {t(`pillars.${key}.title`)}
                </h2>
                <p className="mt-2 font-heading text-lg font-semibold text-blue">{t(`pillars.${key}.subtitle`)}</p>
                <div className="mt-6 space-y-4 text-lg leading-8 text-ink/80">
                  {(t.raw(`pillars.${key}.paragraphs`) as string[]).map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                </div>
                <References
                  className="mt-6"
                  label={tDiscover("readThePassage")}
                  references={t(`pillars.${key}.references`)}
                />
                <ButtonLink href={href} variant="outline" size="default" arrow className="mt-7">
                  {t(`pillars.${key}.link`)}
                </ButtonLink>
              </div>
            </article>
          ))}
        </Container>
      </Section>

      <Section tone="white">
        <Container>
          <SectionHeading title={t("principles.title")} />
          <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {principles.map(({ key, icon: Icon }) => (
              <li key={key} className="rounded-2xl border border-line bg-canvas/60 p-7">
                <Icon aria-hidden="true" className="size-6 text-blue" />
                <h3 className="mt-5 text-lg font-bold text-navy">{t(`principles.items.${key}.title`)}</h3>
                <p className="mt-2 leading-7 text-slate">{t(`principles.items.${key}.description`)}</p>
              </li>
            ))}
          </ul>
        </Container>
      </Section>

      <CtaBand
        title={t("cta.title")}
        description={t("cta.description")}
        primary={{ href: routes.discoverJesus, label: t("cta.primary") }}
        secondary={{ href: routes.statementOfFaith, label: t("cta.secondary") }}
      />
    </>
  );
}

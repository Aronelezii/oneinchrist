import { BookMarked, HeartHandshake, Scale, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { ButtonLink } from "@/components/shared/button-link";
import { Container } from "@/components/shared/container";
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

const purposes: { key: "evangelism" | "discipleship" | "fellowship" | "service"; photo: PhotoId }[] = [
  { key: "evangelism", photo: "share" },
  { key: "discipleship", photo: "bibleCoffee" },
  { key: "fellowship", photo: "community" },
  { key: "service", photo: "serve" },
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
          {purposes.map(({ key, photo }, i) => (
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
                  "aspect-[4/3] rounded-[2rem] shadow-lift lg:col-span-6",
                  i % 2 === 1 && "lg:order-2",
                )}
              />
              <div className="lg:col-span-6">
                <p className="font-heading text-6xl font-extrabold text-gold/70">{t(`purposes.${key}.number`)}</p>
                <h2 id={`${key}-title`} className="mt-2 text-3xl font-extrabold text-navy sm:text-4xl">
                  {t(`purposes.${key}.title`)}
                </h2>
                <p className="mt-2 font-heading text-lg font-semibold text-blue">{t(`purposes.${key}.subtitle`)}</p>
                <div className="mt-6 space-y-4 text-lg leading-8 text-ink/80">
                  {(t.raw(`purposes.${key}.paragraphs`) as string[]).map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                </div>
                <References
                  className="mt-6"
                  label={tDiscover("readThePassage")}
                  references={t(`purposes.${key}.references`)}
                />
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
              <li key={key} className="rounded-3xl border border-line bg-canvas/60 p-7">
                <Icon aria-hidden="true" className="size-6 text-blue" />
                <h3 className="mt-5 text-lg font-bold text-navy">{t(`principles.items.${key}.title`)}</h3>
                <p className="mt-2 leading-7 text-slate">{t(`principles.items.${key}.description`)}</p>
              </li>
            ))}
          </ul>
        </Container>
      </Section>

      <Section tone="navy" spacing="compact" className="overflow-hidden">
        <div aria-hidden="true" className="absolute inset-0 bg-grain opacity-50" />
        <Container className="relative flex flex-col gap-8 py-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-extrabold sm:text-4xl">{t("cta.title")}</h2>
            <p className="mt-3 text-lg text-white/70">{t("cta.description")}</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <ButtonLink href={routes.discoverJesus} variant="gold" arrow>
              {t("cta.primary")}
            </ButtonLink>
            <ButtonLink href={routes.statementOfFaith} variant="outline-inverse">
              {t("cta.secondary")}
            </ButtonLink>
          </div>
        </Container>
      </Section>
    </>
  );
}

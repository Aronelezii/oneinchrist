import { BookOpen, Check, Cross, DoorOpen, Globe2, HeartPulse, Layers, ShieldCheck, Users } from "lucide-react";
import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { pillars } from "@/components/home/pillars";
import { PillarCard } from "@/components/home/pillar-card";
import { Container } from "@/components/shared/container";
import { Notice } from "@/components/shared/notice";
import { PageHero } from "@/components/shared/page-hero";
import { Photo } from "@/components/shared/photo";
import { ScriptureQuote } from "@/components/shared/scripture-quote";
import { Section } from "@/components/shared/section";
import { SectionHeading } from "@/components/shared/section-heading";
import type { AppLocale } from "@/i18n/routing";
import { photos } from "@/lib/images";
import { buildPageMetadata } from "@/lib/metadata";
import { routes } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[locale]/about">): Promise<Metadata> {
  const { locale } = await params;
  return buildPageMetadata({ locale: locale as AppLocale, page: "about", href: routes.about });
}

const audiences = [
  "seekers",
  "exploring",
  "new",
  "established",
  "youth",
  "leaders",
  "creators",
  "churches",
  "missionaries",
] as const;

const differentiators = [
  { key: "jesus", icon: Cross },
  { key: "seekers", icon: DoorOpen },
  { key: "whole", icon: Layers },
  { key: "global", icon: Globe2 },
  { key: "healthy", icon: HeartPulse },
] as const;

const commitments = [
  { key: "scripture", icon: BookOpen },
  { key: "community", icon: Users },
  { key: "integrity", icon: ShieldCheck },
] as const;

export default function AboutPage() {
  const t = useTranslations("About");
  const tPillars = useTranslations("Home.pillars");
  const tImages = useTranslations("Images");

  return (
    <>
      <PageHero
        eyebrow={t("hero.eyebrow")}
        title={t("hero.title")}
        description={t("hero.description")}
        photo="group"
      />

      <Section tone="white">
        <Container className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="space-y-14 lg:col-span-7">
            {(["what", "why"] as const).map((key) => (
              <div key={key}>
                <h2 className="text-3xl font-extrabold text-navy sm:text-4xl">{t(`${key}.title`)}</h2>
                <div className="mt-5 space-y-5 text-lg leading-8 text-ink/80">
                  {(t.raw(`${key}.paragraphs`) as string[]).map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-line bg-canvas p-8 sm:p-10 lg:sticky lg:top-28">
              <ScriptureQuote verse="galatians3_28" size="lg" />
            </div>
          </div>
        </Container>
      </Section>

      <Section tone="navy" spacing="compact" className="overflow-hidden">
        <div aria-hidden="true" className="absolute inset-0 bg-grain opacity-50" />
        <Container className="relative grid gap-6 py-6 md:grid-cols-2">
          <div id="mission" className="scroll-mt-28 rounded-2xl bg-white/5 p-8 ring-1 ring-white/10 sm:p-10">
            <h2 className="text-eyebrow text-gold">{t("missionTitle")}</h2>
            <p className="mt-4 font-serif text-xl leading-9 sm:text-2xl sm:leading-10">{t("mission")}</p>
          </div>
          <div id="vision" className="scroll-mt-28 rounded-2xl bg-white/5 p-8 ring-1 ring-white/10 sm:p-10">
            <h2 className="text-eyebrow text-gold">{t("visionTitle")}</h2>
            <p className="mt-4 font-serif text-xl leading-9 sm:text-2xl sm:leading-10">{t("vision")}</p>
          </div>
        </Container>
      </Section>

      <Section tone="canvas" spacing="compact">
        <Container className="max-w-4xl py-6 text-center">
          <h2 className="text-3xl font-extrabold text-navy sm:text-4xl">{t("longTerm.title")}</h2>
          <div className="mt-6 space-y-5 font-serif text-xl leading-9 text-ink/85">
            {(t.raw("longTerm.paragraphs") as string[]).map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </Container>
      </Section>

      <Section tone="white">
        <Container>
          <SectionHeading title={t("different.title")} />
          <ul className="mt-12 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {differentiators.map(({ key, icon: Icon }) => (
              <li key={key} className="border-t border-line pt-6">
                <Icon aria-hidden="true" className="size-6 text-gold" />
                <h3 className="mt-4 text-lg font-bold text-navy">{t(`different.items.${key}.title`)}</h3>
                <p className="mt-2 leading-7 text-slate">{t(`different.items.${key}.description`)}</p>
              </li>
            ))}
          </ul>
        </Container>
      </Section>

      <Section tone="canvas">
        <Container>
          <SectionHeading title={t("pillarsTitle")} description={t("pillarsDescription")} />
          <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {pillars.map(({ key, icon }, i) => (
              <li key={key}>
                <PillarCard
                  icon={icon}
                  index={i + 1}
                  name={tPillars(`${key}.name`)}
                  title={tPillars(`${key}.title`)}
                  description={tPillars(`${key}.description`)}
                />
              </li>
            ))}
          </ul>
        </Container>
      </Section>

      <Section tone="white">
        <Container className="grid gap-14 lg:grid-cols-12 lg:items-center lg:gap-16">
          <Photo
            id="study"
            sizes="(min-width: 1024px) 42vw, 92vw"
            className="aspect-[4/3] rounded-2xl shadow-lift lg:col-span-5"
          />
          <div className="lg:col-span-7">
            <SectionHeading title={t("serves.title")} description={t("serves.description")} />
            <ul className="mt-9 grid gap-3 sm:grid-cols-2">
              {audiences.map((key) => (
                <li key={key} className="flex items-start gap-3 text-[1.0625rem] text-ink/85">
                  <Check aria-hidden="true" className="mt-1 size-4.5 shrink-0 text-success" />
                  {t(`serves.groups.${key}`)}
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </Section>

      <Section tone="canvas">
        <Container>
          <SectionHeading title={t("commitment.title")} />
          <ul className="mt-12 grid gap-5 md:grid-cols-3">
            {commitments.map(({ key, icon: Icon }) => (
              <li key={key} className="rounded-2xl border border-line bg-white p-8 shadow-soft">
                <Icon aria-hidden="true" className="size-7 text-gold" />
                <h3 className="mt-6 text-xl font-bold text-navy">{t(`commitment.${key}.title`)}</h3>
                <p className="mt-3 leading-7 text-slate">{t(`commitment.${key}.description`)}</p>
              </li>
            ))}
          </ul>
          <Notice title={t("status.title")} className="mt-12">
            {t("status.description")}
          </Notice>
        </Container>
      </Section>

      <Section tone="white" spacing="compact" id="photo-credits" className="scroll-mt-20">
        <Container>
          <h2 className="text-xl font-bold text-navy">{t("credits.title")}</h2>
          <p className="mt-2 text-slate">{t("credits.description")}</p>
          <ul className="mt-6 grid gap-x-8 gap-y-2 text-sm sm:grid-cols-2 lg:grid-cols-3">
            {Object.entries(photos).map(([id, photo]) => (
              <li key={id} className="text-slate">
                <a
                  href={photo.sourceUrl}
                  className="text-navy underline decoration-line underline-offset-4 hover:decoration-gold"
                  rel="noopener"
                >
                  {tImages(id as keyof typeof photos)}
                </a>{" "}
                — <a href={photo.profileUrl} rel="noopener" className="hover:text-navy">{photo.photographer}</a>
              </li>
            ))}
          </ul>
        </Container>
      </Section>
    </>
  );
}

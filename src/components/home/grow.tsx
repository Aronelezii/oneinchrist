import { BookOpen, CalendarDays, Compass, Library } from "lucide-react";
import { useTranslations } from "next-intl";
import { ButtonLink } from "@/components/shared/button-link";
import { Container } from "@/components/shared/container";
import { Photo } from "@/components/shared/photo";
import { ScriptureQuote } from "@/components/shared/scripture-quote";
import { Section } from "@/components/shared/section";
import { SectionHeading } from "@/components/shared/section-heading";
import { StatusBadge } from "@/components/shared/status-badge";
import { Link } from "@/i18n/navigation";
import { contentRoutes } from "@/lib/content/paths";
import { routes } from "@/lib/site";

const features = [
  { key: "bible", icon: BookOpen, href: routes.bible },
  { key: "devotionals", icon: CalendarDays, href: contentRoutes.devotionals },
  // Planned: no page yet, so these cards carry a badge instead of a link.
  { key: "studies", icon: Library, href: null },
  { key: "discipleship", icon: Compass, href: null },
] as const;

export function GrowSection() {
  const t = useTranslations("Home.grow");

  return (
    <Section id="grow" tone="canvas" aria-labelledby="grow-title">
      <Container>
        <SectionHeading
          id="grow-title"
          eyebrow={t("eyebrow")}
          title={t("title")}
          description={t("description")}
        />

        <div className="mt-14 grid gap-5 lg:grid-cols-12">
          <div
            id="bible"
            className="relative isolate flex min-h-[26rem] flex-col justify-end overflow-hidden rounded-2xl bg-navy-deep p-8 text-white sm:p-10 lg:col-span-5 lg:row-span-2"
          >
            <Photo
              id="bibleHand"
              decorative
              sizes="(min-width: 1024px) 40vw, 92vw"
              className="absolute inset-0 -z-10"
              imageClassName="opacity-45"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 -z-10 bg-gradient-to-t from-navy-deep via-navy-deep/80 to-navy-deep/10"
            />
            <ScriptureQuote verse="psalm119_105" tone="light" size="lg" />
          </div>

          <ul className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
            {features.map(({ key, icon: Icon, href }) => (
              <li
                key={key}
                className="group relative rounded-2xl border border-line bg-white p-7 shadow-soft transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-lift"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="flex size-11 items-center justify-center rounded-xl bg-gold-soft/60 text-navy">
                    <Icon aria-hidden="true" className="size-5" />
                  </span>
                  {!href && <StatusBadge>{t("status")}</StatusBadge>}
                </div>
                <h3 className="mt-6 text-lg font-bold text-navy">
                  {href ? (
                    <Link href={href} className="after:absolute after:inset-0 after:rounded-2xl group-hover:text-blue">
                      {t(`features.${key}.title`)}
                    </Link>
                  ) : (
                    t(`features.${key}.title`)
                  )}
                </h3>
                <p className="mt-2 text-[0.95rem] leading-7 text-slate">
                  {t(`features.${key}.description`)}
                </p>
              </li>
            ))}
          </ul>
        </div>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href={routes.grow} arrow>
            {t("cta")}
          </ButtonLink>
          <ButtonLink href={routes.bible} variant="outline">
            {t("bibleCta")}
          </ButtonLink>
        </div>
      </Container>
    </Section>
  );
}

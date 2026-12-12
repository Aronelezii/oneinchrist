import { Globe2, HeartHandshake, Sprout } from "lucide-react";
import { useTranslations } from "next-intl";
import { ButtonLink } from "@/components/shared/button-link";
import { Container } from "@/components/shared/container";
import { Photo } from "@/components/shared/photo";
import { Section } from "@/components/shared/section";
import { SectionHeading } from "@/components/shared/section-heading";
import { routes } from "@/lib/site";

const points = [
  { key: "access", icon: Globe2 },
  { key: "grow", icon: Sprout },
  { key: "connect", icon: HeartHandshake },
] as const;

export function MissionSection() {
  const t = useTranslations("Home.mission");

  return (
    <Section id="our-mission" tone="white" aria-labelledby="mission-title">
      <Container className="grid gap-14 lg:grid-cols-12 lg:items-center lg:gap-16">
        <div className="relative lg:col-span-5">
          <Photo
            id="mission"
            sizes="(min-width: 1024px) 40vw, 92vw"
            className="aspect-[4/5] rounded-[2rem] shadow-lift sm:aspect-[16/11] lg:aspect-[4/5]"
          />
          <div
            aria-hidden="true"
            className="absolute -bottom-5 -left-5 -z-0 hidden size-28 rounded-3xl border border-gold/40 sm:block"
          />
        </div>

        <div className="lg:col-span-7">
          <SectionHeading id="mission-title" eyebrow={t("eyebrow")} title={t("title")} />
          <p className="mt-6 font-serif text-xl leading-9 text-navy sm:text-2xl sm:leading-10">
            {t("lead")}
          </p>
          <p className="mt-5 text-lg leading-8 text-slate">{t("body")}</p>

          <ul className="mt-10 grid gap-6 sm:grid-cols-3">
            {points.map(({ key, icon: Icon }) => (
              <li key={key} className="border-t border-line pt-5">
                <Icon aria-hidden="true" className="size-6 text-gold" />
                <h3 className="mt-3 text-base font-bold text-navy">{t(`points.${key}.title`)}</h3>
                <p className="mt-2 text-sm leading-6 text-slate">{t(`points.${key}.description`)}</p>
              </li>
            ))}
          </ul>

          <ButtonLink href={routes.mission} variant="outline" arrow className="mt-10">
            {t("cta")}
          </ButtonLink>
        </div>
      </Container>
    </Section>
  );
}

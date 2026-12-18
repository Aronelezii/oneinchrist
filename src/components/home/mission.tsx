import { useTranslations } from "next-intl";
import { ButtonLink } from "@/components/shared/button-link";
import { Container } from "@/components/shared/container";
import { Photo } from "@/components/shared/photo";
import { Section } from "@/components/shared/section";
import { SectionHeading } from "@/components/shared/section-heading";
import { routes } from "@/lib/site";

const points = ["access", "grow", "connect"] as const;

export function MissionSection() {
  const t = useTranslations("Home.mission");

  return (
    <Section id="our-mission" tone="white" spacing="none" aria-labelledby="mission-title">
      <div className="lg:grid lg:grid-cols-2">
        {/* Runs to the edge of the screen. */}
        <Photo
          id="mission"
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="aspect-[4/3] sm:aspect-[16/9] lg:aspect-auto lg:min-h-[44rem]"
        />
        <div className="flex flex-col justify-center px-5 py-16 sm:px-8 sm:py-20 lg:max-w-[40rem] lg:px-16 xl:pl-20">
          <SectionHeading id="mission-title" eyebrow={t("eyebrow")} title={t("title")} />
          <p className="mt-7 font-serif text-2xl leading-9 text-navy sm:text-[1.7rem] sm:leading-[1.45]">
            {t("lead")}
          </p>
          <p className="mt-6 text-[1.0625rem] leading-8 text-ink/75">{t("body")}</p>
          <div className="mt-9">
            <ButtonLink href={routes.mission} variant="outline" arrow>
              {t("cta")}
            </ButtonLink>
          </div>
        </div>
      </div>

      <div className="bg-navy text-white">
        <Container>
          <ul className="grid divide-y divide-white/15 md:grid-cols-3 md:divide-x md:divide-y-0">
            {points.map((key) => (
              <li key={key} className="py-9 md:px-8 md:py-12 md:first:pl-0 md:last:pr-0">
                <h3 className="text-xl font-bold">{t(`points.${key}.title`)}</h3>
                <p className="mt-3 text-base leading-7 text-white/75">
                  {t(`points.${key}.description`)}
                </p>
              </li>
            ))}
          </ul>
        </Container>
      </div>
    </Section>
  );
}

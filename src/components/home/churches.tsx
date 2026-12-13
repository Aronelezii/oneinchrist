import { Building2, Church, Globe, HeartHandshake } from "lucide-react";
import { useTranslations } from "next-intl";
import { ButtonLink } from "@/components/shared/button-link";
import { Container } from "@/components/shared/container";
import { Photo } from "@/components/shared/photo";
import { Section } from "@/components/shared/section";
import { SectionHeading } from "@/components/shared/section-heading";
import { routes } from "@/lib/site";

const points = [
  { key: "churches", icon: Church },
  { key: "ministries", icon: HeartHandshake },
  { key: "organizations", icon: Building2 },
  { key: "missionaries", icon: Globe },
] as const;

export function ChurchesSection() {
  const t = useTranslations("Home.churches");

  return (
    <Section tone="canvas" aria-labelledby="churches-title">
      <Container>
        <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-soft lg:grid lg:grid-cols-2">
          <Photo
            id="churches"
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="aspect-[16/10] lg:aspect-auto lg:h-full lg:min-h-[34rem]"
          />
          <div className="p-8 sm:p-12 lg:p-14">
            <SectionHeading
              id="churches-title"
              eyebrow={t("eyebrow")}
              title={t("title")}
              description={t("description")}
            />
            <ul className="mt-9 grid grid-cols-2 gap-3">
              {points.map(({ key, icon: Icon }) => (
                <li key={key} className="flex items-center gap-3 rounded-2xl bg-canvas px-4 py-3.5">
                  <Icon aria-hidden="true" className="size-5 shrink-0 text-gold" />
                  <span className="font-heading text-sm font-semibold text-navy">
                    {t(`points.${key}`)}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-6 text-sm leading-6 text-slate">{t("note")}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <ButtonLink href={routes.churches} arrow>
                {t("cta")}
              </ButtonLink>
              <ButtonLink href={`${routes.about}#vision`} variant="outline">
                {t("secondaryCta")}
              </ButtonLink>
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}

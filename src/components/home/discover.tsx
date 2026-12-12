import { ArrowUpRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { ButtonLink } from "@/components/shared/button-link";
import { Container } from "@/components/shared/container";
import { Photo } from "@/components/shared/photo";
import { Section } from "@/components/shared/section";
import { SectionHeading } from "@/components/shared/section-heading";
import { Link } from "@/i18n/navigation";
import { homeQuestions } from "@/lib/discover";
import { routes } from "@/lib/site";

export function DiscoverSection() {
  const t = useTranslations("Home.discover");

  return (
    <Section id="discover" tone="white" aria-labelledby="discover-title" className="overflow-hidden">
      <Container className="grid gap-14 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <SectionHeading
            id="discover-title"
            eyebrow={t("eyebrow")}
            title={t("title")}
            description={t("description")}
          />
          <p className="mt-5 text-[0.95rem] leading-7 text-slate">{t("note")}</p>
          <Photo
            id="discover"
            sizes="(min-width: 1024px) 38vw, 92vw"
            className="mt-10 aspect-[16/10] rounded-[1.75rem] shadow-soft"
          />
        </div>

        <div className="lg:col-span-7 lg:pt-4">
          <ol className="divide-y divide-line overflow-hidden rounded-[1.75rem] border border-line bg-canvas/60">
            {homeQuestions.map(({ key, anchor }, i) => (
              <li key={key}>
                <Link
                  href={`${routes.discoverJesus}#${anchor}`}
                  className="group flex items-start gap-5 p-6 transition-colors hover:bg-white focus-visible:bg-white sm:p-7"
                >
                  <span className="mt-1 font-heading text-sm font-bold text-gold tabular-nums">
                    0{i + 1}
                  </span>
                  <span className="flex-1">
                    <span className="block font-heading text-lg font-bold text-navy sm:text-xl">
                      {t(`questions.${key}.question`)}
                    </span>
                    <span className="mt-1.5 block text-[0.95rem] leading-7 text-slate">
                      {t(`questions.${key}.answer`)}
                    </span>
                  </span>
                  <ArrowUpRight
                    aria-hidden="true"
                    className="mt-1 size-5 shrink-0 text-slate transition-[transform,color] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-navy"
                  />
                </Link>
              </li>
            ))}
          </ol>
          <ButtonLink href={routes.discoverJesus} arrow className="mt-8">
            {t("cta")}
          </ButtonLink>
        </div>
      </Container>
    </Section>
  );
}

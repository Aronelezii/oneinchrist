import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { ButtonLink } from "@/components/shared/button-link";
import { Container } from "@/components/shared/container";
import { Photo } from "@/components/shared/photo";
import { Section } from "@/components/shared/section";
import { Eyebrow } from "@/components/shared/eyebrow";
import { Link } from "@/i18n/navigation";
import { homeQuestions } from "@/lib/discover";
import { routes } from "@/lib/site";

export function DiscoverSection() {
  const t = useTranslations("Home.discover");

  return (
    <Section id="discover" aria-labelledby="discover-title" className="bg-gold-soft">
      <Container className="grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="flex flex-col lg:col-span-5">
          <Eyebrow className="text-navy">{t("eyebrow")}</Eyebrow>
          <h2
            id="discover-title"
            className="mt-4 text-[2.5rem] leading-[1.05] font-extrabold text-navy sm:text-5xl lg:text-6xl"
          >
            {t("title")}
          </h2>
          <p className="mt-6 text-lg leading-8 text-ink/85">{t("description")}</p>
          <p className="mt-4 text-base leading-7 text-ink/75">{t("note")}</p>
          <div className="mt-8">
            <ButtonLink href={routes.discoverJesus} arrow>
              {t("cta")}
            </ButtonLink>
          </div>
          <Photo
            id="discover"
            sizes="(min-width: 1024px) 38vw, 92vw"
            className="mt-10 aspect-[16/10] rounded-2xl lg:aspect-auto lg:min-h-64 lg:flex-1"
          />
        </div>

        <ul className="divide-y divide-navy/20 border-y border-navy/20 lg:col-span-7 lg:flex lg:flex-col">
          {homeQuestions.map(({ key, anchor }) => (
            <li key={key} className="lg:flex lg:flex-1 lg:items-center">
              <Link
                href={`${routes.discoverJesus}#${anchor}`}
                className="group flex w-full items-center gap-6 py-7 sm:py-8"
              >
                <span className="flex-1">
                  <span className="block font-heading text-2xl leading-tight font-bold tracking-tight text-navy decoration-navy/40 decoration-2 underline-offset-6 group-hover:underline sm:text-[1.75rem]">
                    {t(`questions.${key}.question`)}
                  </span>
                  <span className="mt-2 block text-base leading-7 text-ink/80">
                    {t(`questions.${key}.answer`)}
                  </span>
                </span>
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full border border-navy/30 text-navy transition-colors group-hover:border-navy group-hover:bg-navy group-hover:text-white">
                  <ArrowRight aria-hidden="true" className="size-5" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  );
}

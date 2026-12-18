import { useTranslations } from "next-intl";
import { ButtonLink } from "@/components/shared/button-link";
import { Container } from "@/components/shared/container";
import { Photo } from "@/components/shared/photo";
import { routes } from "@/lib/site";

export function FinalCta() {
  const t = useTranslations("Home.finalCta");

  return (
    <section
      aria-labelledby="final-cta-title"
      className="relative isolate overflow-hidden bg-navy-deep text-white"
    >
      <Photo
        id="hero"
        sizes="(min-width: 1024px) 65vw, 100vw"
        className="aspect-[16/10] bg-navy-deep lg:absolute lg:inset-y-0 lg:right-0 lg:-z-10 lg:aspect-auto lg:w-[65%]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-y-0 right-0 -z-10 hidden w-[65%] bg-gradient-to-r from-navy-deep to-transparent to-45% lg:block"
      />
      <Container className="py-14 sm:py-20 lg:py-40">
        <div className="max-w-xl lg:max-w-lg">
          <h2
            id="final-cta-title"
            className="text-[2.5rem] leading-[1.05] font-extrabold sm:text-6xl"
          >
            {t("title")}
          </h2>
          <p className="mt-6 text-lg leading-8 text-white/85">{t("description")}</p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href={routes.discoverJesus} variant="gold" arrow>
              {t("primaryCta")}
            </ButtonLink>
            <ButtonLink href={routes.about} variant="outline-inverse">
              {t("secondaryCta")}
            </ButtonLink>
          </div>
        </div>
      </Container>
    </section>
  );
}

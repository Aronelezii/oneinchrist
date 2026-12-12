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
        id="cross"
        decorative
        sizes="100vw"
        className="absolute inset-0 -z-10 bg-navy-deep"
        imageClassName="opacity-50"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-b from-navy-deep/70 via-navy-deep/80 to-navy-deep"
      />
      <Container className="py-28 text-center sm:py-36">
        <h2
          id="final-cta-title"
          className="mx-auto max-w-3xl text-4xl leading-[1.05] font-extrabold sm:text-6xl"
        >
          {t("title")}
        </h2>
        <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-white/75 sm:text-xl sm:leading-9">
          {t("description")}
        </p>
        <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
          <ButtonLink href={routes.discoverJesus} variant="gold" arrow>
            {t("primaryCta")}
          </ButtonLink>
          <ButtonLink href={routes.about} variant="outline-inverse">
            {t("secondaryCta")}
          </ButtonLink>
        </div>
      </Container>
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-gold/50 to-transparent" />
    </section>
  );
}

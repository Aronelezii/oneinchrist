import { useTranslations } from "next-intl";
import { ButtonLink } from "@/components/shared/button-link";
import { Container } from "@/components/shared/container";
import { Eyebrow } from "@/components/shared/eyebrow";
import { Photo } from "@/components/shared/photo";
import { ScriptureQuote } from "@/components/shared/scripture-quote";
import { routes } from "@/lib/site";

export function Hero() {
  const t = useTranslations("Home.hero");

  return (
    <section
      aria-labelledby="hero-title"
      className="relative isolate overflow-hidden bg-navy-deep text-white"
    >
      {/* Full-bleed sky: behind the text on phones, the right side on desktop. */}
      <Photo
        id="cross"
        priority
        sizes="(min-width: 1024px) 56vw, 100vw"
        className="absolute inset-x-0 top-0 -z-10 h-[34rem] bg-navy-deep lg:left-auto lg:h-full lg:w-[56%]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 -z-10 h-[34rem] bg-gradient-to-b from-navy-deep/10 via-navy-deep/45 to-navy-deep lg:hidden"
      />
      <div
        aria-hidden="true"
        className="absolute inset-y-0 right-0 -z-10 hidden w-[56%] bg-gradient-to-r from-navy-deep to-transparent to-40% lg:block"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 -z-10 hidden h-64 bg-gradient-to-t from-navy-deep to-transparent lg:block"
      />

      <Container className="flex flex-col justify-end pt-72 sm:pt-80 lg:min-h-[min(52rem,calc(100svh-4.5rem))] lg:pt-24">
        <div className="max-w-2xl lg:my-auto">
          <Eyebrow tone="light">{t("eyebrow")}</Eyebrow>
          <h1
            id="hero-title"
            className="mt-6 text-[2.75rem] leading-[1.02] font-extrabold tracking-[-0.035em] sm:text-6xl lg:text-7xl xl:text-[5rem]"
          >
            {t("title")}
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-8 text-white/85 lg:max-w-lg">
            {t("description")}
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href={routes.discoverJesus} variant="gold" arrow>
              {t("primaryCta")}
            </ButtonLink>
            <ButtonLink href="#our-mission" variant="outline-inverse">
              {t("secondaryCta")}
            </ButtonLink>
          </div>
        </div>

        <div className="mt-14 border-t border-white/20 py-8 lg:mt-10">
          <ScriptureQuote
            verse="psalm119_105"
            tone="light"
            className="sm:flex sm:items-baseline sm:justify-between sm:gap-8 sm:[&_figcaption]:mt-0 sm:[&_figcaption]:shrink-0"
          />
        </div>
      </Container>
    </section>
  );
}

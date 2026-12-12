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
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-grain opacity-50" />
      <div
        aria-hidden="true"
        className="absolute -top-40 right-[-10%] -z-10 size-[42rem] rounded-full bg-blue/40 blur-3xl"
      />
      <svg
        aria-hidden="true"
        viewBox="0 0 800 800"
        className="absolute -bottom-72 -left-64 -z-10 size-[56rem] text-gold/15"
        fill="none"
      >
        <circle cx="400" cy="400" r="300" stroke="currentColor" />
        <circle cx="400" cy="400" r="380" stroke="currentColor" />
      </svg>

      <Container className="grid items-center gap-14 pt-14 pb-20 sm:pt-20 lg:grid-cols-12 lg:gap-10 lg:pt-24 lg:pb-28">
        <div className="lg:col-span-6 xl:col-span-6">
          <Eyebrow tone="light">{t("eyebrow")}</Eyebrow>
          <h1
            id="hero-title"
            className="mt-6 text-[2.6rem] leading-[1.02] font-extrabold tracking-[-0.035em] sm:text-6xl lg:text-[4.1rem] xl:text-[4.6rem]"
          >
            {t("title")}
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-8 text-white/75 sm:text-xl sm:leading-9">
            {t("description")}
          </p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href={routes.discoverJesus} variant="gold" arrow>
              {t("primaryCta")}
            </ButtonLink>
            <ButtonLink href="#our-mission" variant="outline-inverse">
              {t("secondaryCta")}
            </ButtonLink>
          </div>
          <p className="mt-10 font-heading text-xs font-semibold tracking-[0.25em] text-white/45 uppercase">
            {t("pillarsLabel")}
          </p>
        </div>

        <div className="relative lg:col-span-6 lg:pl-6 xl:pl-10">
          <div className="relative mx-auto max-w-xl lg:max-w-none">
            <Photo
              id="hero"
              priority
              sizes="(min-width: 1280px) 600px, (min-width: 1024px) 48vw, 92vw"
              className="aspect-[4/5] rounded-[2rem] shadow-2xl ring-1 ring-white/10 sm:aspect-[5/5] lg:aspect-[4/5]"
            />
            <Photo
              id="bibleCoffee"
              sizes="200px"
              className="absolute -top-6 -right-3 hidden aspect-square w-36 rounded-2xl border-4 border-navy-deep shadow-xl sm:block lg:-right-6 xl:w-44"
            />
            <div className="relative -mt-20 ml-auto w-[92%] rounded-2xl border border-white/10 bg-white/95 p-6 text-ink shadow-2xl backdrop-blur sm:absolute sm:-bottom-8 sm:-left-4 sm:mt-0 sm:w-80 lg:-left-12">
              <p className="mb-3 text-eyebrow text-slate">{t("scriptureLabel")}</p>
              <ScriptureQuote verse="psalm119_105" />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

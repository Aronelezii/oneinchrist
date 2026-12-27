import { useTranslations } from "next-intl";
import { Container } from "@/components/shared/container";
import { Verse } from "@/components/shared/verse";
import { localeDefinitions } from "@/i18n/config";
import { Globe } from "../globe";

const plannedLanguages = localeDefinitions.filter((locale) => !locale.enabled);

export function GlobalCommunity() {
  const t = useTranslations("Home.global");
  return (
    <section className="on-dark relative isolate overflow-hidden bg-forest text-on-dark">
      <Globe className="absolute start-1/2 top-1/2 -z-10 w-[64rem] max-w-none -translate-x-1/2 -translate-y-[30%] text-sage/25 lg:start-auto lg:-end-60 lg:w-[72rem] lg:translate-x-0 lg:-translate-y-1/2 rtl:translate-x-1/2 lg:rtl:translate-x-0" />
      <Container className="py-24 sm:py-32 lg:py-40">
        <div className="max-w-3xl">
          <Verse
            name="multitude"
            textClassName="text-title leading-tight tracking-tight"
            referenceClassName="mt-5 text-on-dark-muted"
          />
          <h2 className="mt-16 text-heading-1">{t("title")}</h2>
          <p className="mt-4 max-w-xl text-body-lg text-on-dark-muted">{t("body")}</p>
          <p className="mt-8 text-body-sm text-on-dark-muted">{t("languages")}</p>
          <ul className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-heading-3">
            {plannedLanguages.map(({ code, nativeName }) => (
              <li key={code} lang={code}>
                {nativeName}
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}

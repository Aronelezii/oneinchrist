import { useTranslations } from "next-intl";
import { ArrowLink } from "@/components/shared/arrow-link";
import { Container } from "@/components/shared/container";
import { Photo } from "@/components/shared/photo";
import { Verse } from "@/components/shared/verse";
import { routes } from "@/config/routes";

export function Purpose() {
  const t = useTranslations("Home.purpose");
  return (
    <section className="border-t bg-surface">
      <Container className="py-20 sm:py-28">
        <div className="grid gap-12 lg:grid-cols-[1.25fr_1fr] lg:gap-20">
          <div className="lg:py-6">
            <h2 className="max-w-2xl text-title">{t("title")}</h2>
            <div className="mt-8 grid max-w-xl gap-5 text-body-lg text-ink-muted">
              <p>{t("first")}</p>
              <p>{t("second")}</p>
            </div>
            <ArrowLink href={routes.public.about} className="mt-6 text-primary">
              {t("action")}
            </ArrowLink>
          </div>
          <Photo
            id="prayingTogether"
            sizes="(min-width: 64rem) 34rem, 100vw"
            className="aspect-4/3 rounded-lg lg:aspect-auto lg:min-h-112"
          />
        </div>
        <Verse
          name="unityFull"
          className="reveal mt-16 border-t pt-12 sm:mt-24 sm:pt-16"
          textClassName="text-heading-1 max-w-5xl leading-snug text-forest"
          referenceClassName="mt-5 text-ink-muted"
        />
      </Container>
    </section>
  );
}

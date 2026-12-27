import { useTranslations } from "next-intl";
import { ArrowLink } from "@/components/shared/arrow-link";
import { Container } from "@/components/shared/container";
import { Photo } from "@/components/shared/photo";
import { Verse } from "@/components/shared/verse";
import { routes } from "@/config/routes";

const items = ["reading", "devotionals", "discipleship", "learning", "growth"] as const;

export function Grow() {
  const t = useTranslations("Home.grow");
  return (
    <section className="bg-surface">
      <div className="mx-auto grid max-w-[100rem] lg:grid-cols-[5fr_7fr]">
        <Photo id="morningBible" sizes="(min-width: 64rem) 42vw, 100vw" className="aspect-square sm:aspect-3/2 lg:aspect-auto" />
        <Container className="py-16 sm:py-24 lg:px-16 xl:px-24">
          <Verse
            name="lamp"
            textClassName="text-title leading-tight tracking-tight text-forest"
            referenceClassName="text-ink-muted"
          />
          <h2 className="mt-14 text-heading-1">{t("title")}</h2>
          <p className="mt-4 max-w-xl text-body-lg text-ink-muted">{t("intro")}</p>
          <dl className="mt-10 border-b">
            {items.map((item) => (
              <div key={item} className="grid gap-x-8 gap-y-1 border-t py-4.5 sm:grid-cols-[12rem_1fr]">
                <dt className="text-heading-4">{t(`items.${item}.title`)}</dt>
                <dd className="text-ink-muted">{t(`items.${item}.description`)}</dd>
              </div>
            ))}
          </dl>
          <ArrowLink href={routes.public.bible} className="mt-6 text-primary">
            {t("action")}
          </ArrowLink>
        </Container>
      </div>
    </section>
  );
}

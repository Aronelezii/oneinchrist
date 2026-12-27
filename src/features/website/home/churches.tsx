import { useTranslations } from "next-intl";
import { ButtonLink } from "@/components/shared/button-link";
import { Container } from "@/components/shared/container";
import { Photo } from "@/components/shared/photo";
import { routes } from "@/config/routes";

export function Churches() {
  const t = useTranslations("Home.churches");
  return (
    <section>
      <Container className="grid gap-10 py-20 sm:py-28 md:grid-cols-[2fr_3fr] md:items-center md:gap-16 lg:gap-24">
        <Photo
          id="churchBuilding"
          sizes="(min-width: 48rem) 30rem, 100vw"
          className="aspect-4/5 max-h-160 w-full rounded-lg rounded-t-full"
        />
        <div>
          <h2 className="text-title">{t("title")}</h2>
          <p className="mt-6 max-w-xl text-body-lg text-ink-muted">{t("body")}</p>
          <ButtonLink href={routes.public.churches} size="lg" className="mt-8">
            {t("action")}
          </ButtonLink>
          <p className="mt-4 text-body-sm text-ink-muted">{t("status")}</p>
        </div>
      </Container>
    </section>
  );
}

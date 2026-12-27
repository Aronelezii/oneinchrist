import { useTranslations } from "next-intl";
import { ButtonLink } from "@/components/shared/button-link";
import { Container } from "@/components/shared/container";
import { routes } from "@/config/routes";
import { SymbolPhotos } from "../symbol-photos";

export function Hero() {
  const t = useTranslations("Home.hero");
  return (
    <Container className="grid items-center gap-12 pt-12 pb-16 sm:pt-16 sm:pb-24 lg:grid-cols-[1fr_1.08fr] lg:gap-14 lg:pt-14">
      <div>
        <h1 className="text-display whitespace-pre-line">{t("title")}</h1>
        <p className="mt-6 max-w-lg text-body-lg text-ink-muted">{t("intro")}</p>
        <div className="mt-9 flex flex-wrap gap-3">
          <ButtonLink href={routes.public.explore} size="lg">
            {t("primaryAction")}
          </ButtonLink>
          <ButtonLink href={routes.public.mission} size="lg" variant="outline">
            {t("secondaryAction")}
          </ButtonLink>
        </div>
      </div>
      <SymbolPhotos className="mx-auto w-full max-w-md sm:max-w-lg lg:max-w-none" />
    </Container>
  );
}

import { useTranslations } from "next-intl";
import { ButtonLink } from "@/components/shared/button-link";
import { Container } from "@/components/shared/container";
import { Eyebrow } from "@/components/shared/eyebrow";
import { routes } from "@/lib/site";

export default function NotFound() {
  const t = useTranslations("NotFound");
  return (
    <Container className="flex min-h-[60vh] flex-col items-start justify-center py-24">
      <Eyebrow>{t("eyebrow")}</Eyebrow>
      <h1 className="mt-4 max-w-2xl text-4xl font-extrabold text-navy sm:text-5xl">{t("title")}</h1>
      <p className="mt-5 max-w-xl text-lg leading-8 text-slate">{t("description")}</p>
      <div className="mt-9 flex flex-col gap-3 sm:flex-row">
        <ButtonLink href={routes.home}>{t("home")}</ButtonLink>
        <ButtonLink href={routes.discoverJesus} variant="outline" arrow>
          {t("discover")}
        </ButtonLink>
      </div>
    </Container>
  );
}

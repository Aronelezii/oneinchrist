import { useTranslations } from "next-intl";
import { ButtonLink } from "@/components/shared/button-link";
import { Container } from "@/components/shared/container";
import { Photo } from "@/components/shared/photo";
import { routes } from "@/config/routes";

export function FinalCall() {
  const t = useTranslations("Home.final");
  return (
    <section className="relative isolate flex min-h-144 lg:min-h-176">
      {/* The filter turns the people into silhouettes and hides the print on one shirt. */}
      <Photo id="lakeside" sizes="100vw" className="absolute inset-0 -z-20" imageClassName="brightness-75 contrast-160" />
      {/* Evens out the mist behind the text; the people below stay untouched. */}
      <div className="absolute inset-0 -z-10 bg-linear-to-b from-canvas from-20% via-canvas/70 via-50% to-transparent to-75%" />
      <Container className="pt-20 pb-64 text-center sm:pt-24 lg:pt-28">
        <h2 className="mx-auto max-w-4xl text-display">{t("title")}</h2>
        <p className="mx-auto mt-5 max-w-xl text-body-lg">{t("body")}</p>
        <ButtonLink href={routes.public.explore} size="lg" className="mt-8">
          {t("action")}
        </ButtonLink>
      </Container>
    </section>
  );
}

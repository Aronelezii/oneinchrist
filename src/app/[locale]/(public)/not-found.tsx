import { useTranslations } from "next-intl";
import { ButtonLink } from "@/components/shared/button-link";
import { Container } from "@/components/shared/container";
import { EmptyState } from "@/components/shared/empty-state";
import { routes } from "@/config/routes";

export default function NotFound() {
  const t = useTranslations("Common.notFound");
  return (
    <Container width="content" className="py-16 sm:py-24">
      <EmptyState
        headingLevel="h1"
        title={t("title")}
        description={t("description")}
        action={<ButtonLink href={routes.public.home}>{t("action")}</ButtonLink>}
      />
    </Container>
  );
}

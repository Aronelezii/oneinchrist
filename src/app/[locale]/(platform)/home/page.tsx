import { Sprout } from "lucide-react";
import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { ButtonLink } from "@/components/shared/button-link";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { routes } from "@/config/routes";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Platform.home");
  return { title: t("title") };
}

export default function PlatformHomePage() {
  const t = useTranslations("Platform.home");
  return (
    <>
      <PageHeader title={t("title")} description={t("description")} />
      <EmptyState
        className="mt-8"
        icon={Sprout}
        title={t("emptyTitle")}
        description={t("emptyDescription")}
        action={
          <ButtonLink href={routes.public.divisions} variant="outline">
            {t("emptyAction")}
          </ButtonLink>
        }
      />
    </>
  );
}

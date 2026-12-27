import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { ButtonLink } from "@/components/shared/button-link";
import { PageHeader } from "@/components/shared/page-header";
import { routes } from "@/config/routes";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Auth.welcome");
  return { title: t("metaTitle") };
}

export default function WelcomePage() {
  const t = useTranslations("Auth.welcome");
  return (
    <>
      <PageHeader title={t("title")} description={t("description")} />
      <ButtonLink href={routes.public.explore} variant="outline" className="mt-7">
        {t("action")}
      </ButtonLink>
    </>
  );
}

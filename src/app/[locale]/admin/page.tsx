import { LayoutDashboard } from "lucide-react";
import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Navigation");
  return { title: t("adminLabel") };
}

export default function AdminOverviewPage() {
  const t = useTranslations("Admin.overview");
  return (
    <>
      <PageHeader title={t("title")} description={t("description")} />
      <EmptyState className="mt-8" icon={LayoutDashboard} title={t("emptyTitle")} description={t("emptyDescription")} />
    </>
  );
}

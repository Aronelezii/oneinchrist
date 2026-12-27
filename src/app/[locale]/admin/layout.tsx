import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { AppShell } from "@/components/layout/app-shell";
import { adminNavigation } from "@/config/navigation";
import { visibleItems } from "@/lib/navigation";

export const metadata: Metadata = { robots: { index: false } };

/**
 * NOT PROTECTED. There are no accounts yet, so anyone can open this shell, and
 * it holds no data. The authentication phase must check the signed-in person
 * on the server and pass their real permissions here before any tool is added.
 */
export default function AdminLayout({ children }: LayoutProps<"/[locale]/admin">) {
  const t = useTranslations("Navigation");
  return (
    <AppShell items={visibleItems(adminNavigation, ["admin.access"])} areaLabel={t("adminLabel")} tone="dark">
      {children}
    </AppShell>
  );
}

import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { AppShell } from "@/components/layout/app-shell";
import { platformNavigation } from "@/config/navigation";
import { visibleItems } from "@/lib/navigation";

export const metadata: Metadata = { robots: { index: false } };

export default function PlatformLayout({ children }: LayoutProps<"/[locale]">) {
  const t = useTranslations("Navigation");
  return (
    <AppShell items={visibleItems(platformNavigation)} areaLabel={t("platformLabel")}>
      {children}
    </AppShell>
  );
}

import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { Suspense } from "react";
import { Panel, PanelSkeleton } from "@/components/account/account-ui";
import { NotificationsForm } from "@/components/account/notifications-form";
import type { AppLocale } from "@/i18n/routing";
import { requireAccount } from "@/lib/auth/session";
import { buildPrivatePageMetadata } from "@/lib/metadata";
import { accountRoutes } from "@/lib/site";
import { SettingsHeader } from "../settings-header";

export async function generateMetadata({ params }: PageProps<"/[locale]/settings/notifications">): Promise<Metadata> {
  const { locale } = await params;
  return buildPrivatePageMetadata({ locale: locale as AppLocale, page: "settingsNotifications" });
}

async function NotificationSettings() {
  const { settings } = await requireAccount(accountRoutes.settingsNotifications);
  return (
    <Panel>
      <NotificationsForm initial={{ email: settings.email_notifications, inApp: settings.in_app_notifications }} />
    </Panel>
  );
}

export default function NotificationSettingsPage() {
  const t = useTranslations("Account.settings.notifications");
  return (
    <>
      <SettingsHeader title={t("title")} description={t("description")} />
      <Suspense fallback={<PanelSkeleton rows={3} />}>
        <NotificationSettings />
      </Suspense>
    </>
  );
}

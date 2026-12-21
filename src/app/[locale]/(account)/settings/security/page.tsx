import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { Panel, PanelSkeleton } from "@/components/account/account-ui";
import { ChangePasswordForm, SignOutEverywhereForm } from "@/components/account/security-forms";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { requireUser } from "@/lib/auth/session";
import { buildPrivatePageMetadata } from "@/lib/metadata";
import { accountRoutes } from "@/lib/site";
import { SettingsHeader } from "../settings-header";

export async function generateMetadata({ params }: PageProps<"/[locale]/settings/security">): Promise<Metadata> {
  const { locale } = await params;
  return buildPrivatePageMetadata({ locale: locale as AppLocale, page: "settingsSecurity" });
}

async function SecuritySettings() {
  const [user, t] = await Promise.all([
    requireUser(accountRoutes.settingsSecurity),
    getTranslations("Account.settings.security"),
  ]);
  return (
    <div className="space-y-6">
      <Panel title={t("emailTitle")}>
        <p className="font-medium text-ink">{user.email}</p>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate">{t("emailNote")}</p>
        <Link
          href={accountRoutes.settingsAccount}
          className="mt-3 inline-block text-sm font-semibold text-blue underline underline-offset-4"
        >
          {t("emailLink")}
        </Link>
      </Panel>
      <Panel title={t("passwordTitle")} description={t("passwordDescription")}>
        <ChangePasswordForm />
      </Panel>
      <Panel title={t("sessionsTitle")} description={t("sessionsBody")}>
        <SignOutEverywhereForm />
      </Panel>
    </div>
  );
}

export default function SecuritySettingsPage() {
  const t = useTranslations("Account.settings.security");
  return (
    <>
      <SettingsHeader title={t("title")} description={t("description")} />
      <Suspense fallback={<PanelSkeleton rows={4} />}>
        <SecuritySettings />
      </Suspense>
    </>
  );
}

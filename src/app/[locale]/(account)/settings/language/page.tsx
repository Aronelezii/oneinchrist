import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { Suspense } from "react";
import { Panel, PanelSkeleton } from "@/components/account/account-ui";
import { LanguageForm } from "@/components/account/language-form";
import type { AppLocale } from "@/i18n/routing";
import { requireAccount } from "@/lib/auth/session";
import { buildPrivatePageMetadata } from "@/lib/metadata";
import { accountRoutes } from "@/lib/site";
import { SettingsHeader } from "../settings-header";

export async function generateMetadata({ params }: PageProps<"/[locale]/settings/language">): Promise<Metadata> {
  const { locale } = await params;
  return buildPrivatePageMetadata({ locale: locale as AppLocale, page: "settingsLanguage" });
}

async function LanguageSettings() {
  const { settings } = await requireAccount(accountRoutes.settingsLanguage);
  return (
    <Panel>
      <LanguageForm initial={settings.preferred_language} />
    </Panel>
  );
}

export default function LanguageSettingsPage() {
  const t = useTranslations("Account.settings.language");
  return (
    <>
      <SettingsHeader title={t("title")} description={t("description")} />
      <Suspense fallback={<PanelSkeleton rows={2} />}>
        <LanguageSettings />
      </Suspense>
    </>
  );
}

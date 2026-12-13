import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { Suspense } from "react";
import { Panel, PanelSkeleton } from "@/components/account/account-ui";
import { PrivacyForm } from "@/components/account/privacy-form";
import type { AppLocale } from "@/i18n/routing";
import { requireAccount } from "@/lib/auth/session";
import { buildPrivatePageMetadata } from "@/lib/metadata";
import { accountRoutes } from "@/lib/site";
import { SettingsHeader } from "../settings-header";

export async function generateMetadata({ params }: PageProps<"/[locale]/settings/privacy">): Promise<Metadata> {
  const { locale } = await params;
  return buildPrivatePageMetadata({ locale: locale as AppLocale, page: "settingsPrivacy" });
}

async function PrivacySettings() {
  const { settings } = await requireAccount(accountRoutes.settingsPrivacy);
  return (
    <Panel>
      <PrivacyForm
        initial={{
          visibility: settings.profile_visibility,
          showBio: settings.show_bio,
          showCountry: settings.show_country,
          discoverable: settings.discoverable,
        }}
      />
    </Panel>
  );
}

export default function PrivacySettingsPage() {
  const t = useTranslations("Account.settings.privacy");
  return (
    <>
      <SettingsHeader title={t("title")} description={t("description")} />
      <Suspense fallback={<PanelSkeleton rows={5} />}>
        <PrivacySettings />
      </Suspense>
    </>
  );
}

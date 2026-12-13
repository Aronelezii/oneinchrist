import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getLocale } from "next-intl/server";
import { Suspense } from "react";
import { Panel, PanelSkeleton } from "@/components/account/account-ui";
import { AvatarUploader } from "@/components/account/avatar-uploader";
import { ProfileForm } from "@/components/account/profile-form";
import type { AppLocale } from "@/i18n/routing";
import { requireAccount } from "@/lib/auth/session";
import { buildPrivatePageMetadata } from "@/lib/metadata";
import { avatarUrl } from "@/lib/supabase/env";
import { accountRoutes } from "@/lib/site";
import { countryOptions } from "@/lib/validation/countries";
import { SettingsHeader } from "../settings-header";

export async function generateMetadata({ params }: PageProps<"/[locale]/settings/profile">): Promise<Metadata> {
  const { locale } = await params;
  return buildPrivatePageMetadata({ locale: locale as AppLocale, page: "settingsProfile" });
}

async function ProfileSettings({ photoTitle, detailsTitle }: { photoTitle: string; detailsTitle: string }) {
  const [{ profile }, locale] = await Promise.all([requireAccount(accountRoutes.settingsProfile), getLocale()]);
  return (
    <div className="space-y-6">
      <Panel title={photoTitle}>
        <AvatarUploader initialUrl={avatarUrl(profile.avatar_path)} name={profile.full_name} />
      </Panel>
      <Panel title={detailsTitle}>
        <ProfileForm
          initial={{
            fullName: profile.full_name,
            username: profile.username,
            bio: profile.bio,
            country: profile.country,
            city: profile.city,
          }}
          countries={countryOptions(locale)}
        />
      </Panel>
    </div>
  );
}

export default function ProfileSettingsPage() {
  const t = useTranslations("Account.settings.profile");
  return (
    <>
      <SettingsHeader title={t("title")} description={t("description")} />
      <Suspense fallback={<PanelSkeleton rows={5} />}>
        <ProfileSettings photoTitle={t("photoTitle")} detailsTitle={t("detailsTitle")} />
      </Suspense>
    </>
  );
}

import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getLocale } from "next-intl/server";
import { Suspense } from "react";
import { Panel, PanelSkeleton } from "@/components/account/account-ui";
import { ProfileForm } from "@/components/account/profile-form";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { requireAccount } from "@/lib/auth/session";
import { buildPrivatePageMetadata } from "@/lib/metadata";
import { accountRoutes } from "@/lib/site";
import { countryOptions } from "@/lib/validation/countries";
import { SettingsHeader } from "../settings-header";

export async function generateMetadata({ params }: PageProps<"/[locale]/settings/profile">): Promise<Metadata> {
  const { locale } = await params;
  return buildPrivatePageMetadata({ locale: locale as AppLocale, page: "settingsProfile" });
}

async function ProfileSettings({ detailsTitle, accountHint }: { detailsTitle: string; accountHint: React.ReactNode }) {
  const [{ profile }, locale] = await Promise.all([requireAccount(accountRoutes.settingsProfile), getLocale()]);
  return (
    <div className="space-y-6">
      <Panel title={detailsTitle} description={accountHint}>
        <ProfileForm
          initial={{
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
        <ProfileSettings
          detailsTitle={t("detailsTitle")}
          accountHint={t.rich("accountHint", {
            link: (chunks) => (
              <Link href={accountRoutes.settingsAccount} className="font-semibold text-blue underline underline-offset-4">
                {chunks}
              </Link>
            ),
          })}
        />
      </Suspense>
    </>
  );
}

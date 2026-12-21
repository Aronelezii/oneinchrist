import { TriangleAlert } from "lucide-react";
import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { Panel, PanelSkeleton } from "@/components/account/account-ui";
import { AvatarUploader } from "@/components/account/avatar-uploader";
import { ChangeEmailForm } from "@/components/account/change-email-form";
import { DeleteAccountForm } from "@/components/account/delete-account-form";
import { PersonalInfoForm } from "@/components/account/personal-info-form";
import { FormAlert } from "@/components/forms/form-alert";
import type { AppLocale } from "@/i18n/routing";
import { localTime, timeZoneOptions } from "@/lib/account/timezones";
import { requireAccount } from "@/lib/auth/session";
import { buildPrivatePageMetadata } from "@/lib/metadata";
import { avatarUrl } from "@/lib/supabase/env";
import { accountRoutes } from "@/lib/site";
import { SettingsHeader } from "../settings-header";

export async function generateMetadata({ params }: PageProps<"/[locale]/settings/account">): Promise<Metadata> {
  const { locale } = await params;
  return buildPrivatePageMetadata({ locale: locale as AppLocale, page: "settingsAccount" });
}

type SearchParams = PageProps<"/[locale]/settings/account">["searchParams"];

/** Everything here is read on the server for the verified session user, through RLS. */
async function AccountSettings({ searchParams }: { searchParams: SearchParams }) {
  const [{ user, profile, settings }, query, locale, format, t] = await Promise.all([
    requireAccount(accountRoutes.settingsAccount),
    searchParams,
    getLocale(),
    getFormatter(),
    getTranslations("Account.settings.account"),
  ]);

  const details = [
    { label: t("createdAt"), value: format.dateTime(new Date(profile.created_at), { dateStyle: "long" }) },
    { label: t("status"), value: t(`statuses.${profile.account_status}`) },
  ];

  return (
    <div className="space-y-6">
      {query.status === "email-changed" && (
        <FormAlert tone="success" title={t("emailChanged.title")}>
          {t("emailChanged.body")}
        </FormAlert>
      )}

      <Panel title={t("personalTitle")} description={t("personalDescription")}>
        <PersonalInfoForm
          initial={{
            firstName: profile.first_name,
            lastName: profile.last_name,
            timezone: profile.timezone,
            preferredLanguage: settings.preferred_language,
          }}
          timeZones={timeZoneOptions(profile.timezone)}
          localTime={localTime(profile.timezone, locale)}
        />
      </Panel>

      <Panel title={t("photoTitle")}>
        <AvatarUploader initialUrl={avatarUrl(profile.avatar_path)} name={profile.full_name} />
      </Panel>

      <Panel title={t("emailTitle")} description={t("emailNote")}>
        <p className="mb-6 text-sm text-slate">
          {t("emailCurrent")}: <span className="font-semibold text-ink">{user.email}</span>
        </p>
        <ChangeEmailForm />
      </Panel>

      <Panel title={t("detailsTitle")}>
        <dl className="grid gap-5 sm:grid-cols-2">
          {details.map((item) => (
            <div key={item.label}>
              <dt className="text-sm text-slate">{item.label}</dt>
              <dd className="mt-1 font-heading font-semibold text-navy">{item.value}</dd>
            </div>
          ))}
        </dl>
      </Panel>
    </div>
  );
}

function DangerZone() {
  const t = useTranslations("Account.settings.account");
  return (
    <section
      aria-labelledby="delete-account"
      className="rounded-2xl border border-destructive/25 bg-white p-6 shadow-soft sm:p-8"
    >
      <h2 id="delete-account" className="flex items-center gap-2.5 font-heading text-xl font-bold text-destructive">
        <TriangleAlert aria-hidden="true" className="size-5.5" />
        {t("dangerTitle")}
      </h2>
      <p className="mt-1.5 leading-7 text-slate">{t("dangerDescription")}</p>
      <h3 className="mt-6 font-heading text-lg font-bold text-navy">{t("warningTitle")}</h3>
      <ul className="mt-3 list-disc space-y-2.5 pl-5 leading-7 text-ink marker:text-destructive/70">
        {(t.raw("consequences") as string[]).map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <h3 className="mt-8 font-heading text-lg font-bold text-navy">{t("retentionTitle")}</h3>
      <ul className="mt-3 list-disc space-y-2 pl-5 leading-7 text-ink/85 marker:text-slate">
        {(t.raw("retention") as string[]).map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <p className="mt-4 text-sm leading-6 text-slate">{t("retentionNote")}</p>
      <div className="mt-8 border-t border-line pt-8">
        <h3 className="font-heading text-lg font-bold text-navy">{t("formTitle")}</h3>
        <div className="mt-6">
          <DeleteAccountForm />
        </div>
      </div>
    </section>
  );
}

export default function AccountSettingsPage({ searchParams }: PageProps<"/[locale]/settings/account">) {
  const t = useTranslations("Account.settings.account");
  return (
    <>
      <SettingsHeader title={t("title")} description={t("description")} />
      <Suspense fallback={<PanelSkeleton rows={6} />}>
        <AccountSettings searchParams={searchParams} />
        <div className="mt-10">
          <DangerZone />
        </div>
      </Suspense>
    </>
  );
}

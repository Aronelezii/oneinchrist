import { TriangleAlert } from "lucide-react";
import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { Suspense } from "react";
import { Panel, PanelSkeleton } from "@/components/account/account-ui";
import { DeleteAccountForm } from "@/components/account/delete-account-form";
import type { AppLocale } from "@/i18n/routing";
import { requireUser } from "@/lib/auth/session";
import { buildPrivatePageMetadata } from "@/lib/metadata";
import { accountRoutes } from "@/lib/site";
import { SettingsHeader } from "../settings-header";

export async function generateMetadata({ params }: PageProps<"/[locale]/settings/account">): Promise<Metadata> {
  const { locale } = await params;
  return buildPrivatePageMetadata({ locale: locale as AppLocale, page: "settingsAccount" });
}

async function DeletionForm() {
  await requireUser(accountRoutes.settingsAccount);
  return <DeleteAccountForm />;
}

export default function DeleteAccountPage() {
  const t = useTranslations("Account.settings.account");
  return (
    <>
      <SettingsHeader title={t("title")} description={t("description")} />
      <div className="space-y-6">
        <section className="rounded-2xl border border-destructive/25 bg-white p-6 shadow-soft sm:p-8">
          <h2 className="flex items-center gap-2.5 font-heading text-xl font-bold text-destructive">
            <TriangleAlert aria-hidden="true" className="size-5.5" />
            {t("warningTitle")}
          </h2>
          <ul className="mt-5 list-disc space-y-2.5 pl-5 leading-7 text-ink marker:text-destructive/70">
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
        </section>
        <Panel title={t("formTitle")}>
          <Suspense fallback={<PanelSkeleton rows={2} className="border-0 p-0 sm:p-0" />}>
            <DeletionForm />
          </Suspense>
        </Panel>
      </div>
    </>
  );
}

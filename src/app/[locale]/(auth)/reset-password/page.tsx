import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { AuthLayout } from "@/components/auth/auth-layout";
import { NotConfiguredNotice } from "@/components/auth/not-configured-notice";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";
import { FormAlert } from "@/components/forms/form-alert";
import { ButtonLink } from "@/components/shared/button-link";
import type { AppLocale } from "@/i18n/routing";
import { hasRecoveryGrant } from "@/lib/auth/recovery";
import { getSessionUser } from "@/lib/auth/session";
import { buildPrivatePageMetadata } from "@/lib/metadata";
import { authRoutes } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[locale]/reset-password">): Promise<Metadata> {
  const { locale } = await params;
  return buildPrivatePageMetadata({ locale: locale as AppLocale, page: "resetPassword" });
}

/**
 * The recovery link signs the user in and marks this browser for a short
 * time. Without both, the link was invalid, expired or never opened here.
 */
async function ResetContent() {
  const user = await getSessionUser();
  if (user && (await hasRecoveryGrant(user.id))) return <ResetPasswordForm />;
  const t = await getTranslations("Auth.reset.invalid");
  return (
    <div className="space-y-6">
      <FormAlert tone="error" title={t("title")}>
        {t("body")}
      </FormAlert>
      <ButtonLink href={authRoutes.forgotPassword} arrow>
        {t("cta")}
      </ButtonLink>
    </div>
  );
}

export default function ResetPasswordPage() {
  const t = useTranslations("Auth.reset");
  return (
    <AuthLayout eyebrow={t("eyebrow")} title={t("title")} description={t("description")}>
      <NotConfiguredNotice className="mb-6" />
      <Suspense fallback={<div className="h-64" aria-hidden="true" />}>
        <ResetContent />
      </Suspense>
    </AuthLayout>
  );
}

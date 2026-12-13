import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { AuthShell } from "@/components/auth/auth-shell";
import { EmailRequestForm } from "@/components/auth/email-request-form";
import { NotConfiguredNotice } from "@/components/auth/not-configured-notice";
import { FormAlert } from "@/components/forms/form-alert";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { buildPrivatePageMetadata } from "@/lib/metadata";
import { authRoutes } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[locale]/forgot-password">): Promise<Metadata> {
  const { locale } = await params;
  return buildPrivatePageMetadata({ locale: locale as AppLocale, page: "forgotPassword" });
}

async function ExpiredNotice({ searchParams }: { searchParams: PageProps<"/[locale]/forgot-password">["searchParams"] }) {
  const query = await searchParams;
  if (query.status !== "expired") return null;
  const t = await getTranslations("Auth.forgot.expired");
  return (
    <FormAlert tone="error" title={t("title")} className="mb-6">
      {t("body")}
    </FormAlert>
  );
}

export default function ForgotPasswordPage({ searchParams }: PageProps<"/[locale]/forgot-password">) {
  const t = useTranslations("Auth.forgot");
  const tCommon = useTranslations("Auth.common");
  return (
    <AuthShell eyebrow={t("eyebrow")} title={t("title")} description={t("description")}>
      <NotConfiguredNotice className="mb-6" />
      <Suspense fallback={null}>
        <ExpiredNotice searchParams={searchParams} />
      </Suspense>
      <EmailRequestForm
        kind="reset"
        submitLabel={t("submit")}
        pendingLabel={t("submitting")}
        successTitle={t("success.title")}
        successBody={t("success.body")}
      />
      <p className="mt-6 text-center text-[0.95rem] text-slate">
        {t("remembered")}{" "}
        <Link href={authRoutes.login} className="font-semibold text-blue underline-offset-4 hover:underline">
          {tCommon("backToLogin")}
        </Link>
      </p>
    </AuthShell>
  );
}

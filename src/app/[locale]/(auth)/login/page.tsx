import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { AuthLayout } from "@/components/auth/auth-layout";
import { LoginForm } from "@/components/auth/login-form";
import { NotConfiguredNotice } from "@/components/auth/not-configured-notice";
import { FormAlert } from "@/components/forms/form-alert";
import type { AppLocale } from "@/i18n/routing";
import { safeNextPath } from "@/lib/auth/redirects";
import { buildPrivatePageMetadata } from "@/lib/metadata";

export async function generateMetadata({ params }: PageProps<"/[locale]/login">): Promise<Metadata> {
  const { locale } = await params;
  return buildPrivatePageMetadata({ locale: locale as AppLocale, page: "login" });
}

const statuses = {
  "password-updated": "passwordUpdated",
  "signed-out-everywhere": "signedOutEverywhere",
  "account-deleted": "accountDeleted",
  "session-expired": "sessionExpired",
} as const;

async function LoginContent({ searchParams }: { searchParams: PageProps<"/[locale]/login">["searchParams"] }) {
  const query = await searchParams;
  const t = await getTranslations("Auth.login.status");
  const statusKey = statuses[String(query.status) as keyof typeof statuses];
  const next = typeof query.next === "string" ? safeNextPath(query.next, "") : "";

  return (
    <>
      {statusKey && (
        <FormAlert
          tone={statusKey === "sessionExpired" ? "info" : "success"}
          title={t(`${statusKey}.title`)}
          className="mb-6"
        >
          {t(`${statusKey}.body`)}
        </FormAlert>
      )}
      <LoginForm next={next || undefined} />
    </>
  );
}

export default function LoginPage({ searchParams }: PageProps<"/[locale]/login">) {
  const t = useTranslations("Auth.login");
  return (
    <AuthLayout eyebrow={t("eyebrow")} title={t("title")} description={t("description")}>
      <NotConfiguredNotice className="mb-6" />
      <Suspense fallback={<LoginForm />}>
        <LoginContent searchParams={searchParams} />
      </Suspense>
    </AuthLayout>
  );
}

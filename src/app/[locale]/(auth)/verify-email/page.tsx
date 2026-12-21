import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { Suspense } from "react";
import { AuthLayout } from "@/components/auth/auth-layout";
import { EmailVerification } from "@/components/auth/email-verification";
import { NotConfiguredNotice } from "@/components/auth/not-configured-notice";
import type { AppLocale } from "@/i18n/routing";
import { buildPrivatePageMetadata } from "@/lib/metadata";

export async function generateMetadata({ params }: PageProps<"/[locale]/verify-email">): Promise<Metadata> {
  const { locale } = await params;
  return buildPrivatePageMetadata({ locale: locale as AppLocale, page: "verifyEmail" });
}

async function VerifyContent({ searchParams }: { searchParams: PageProps<"/[locale]/verify-email">["searchParams"] }) {
  const query = await searchParams;
  return <EmailVerification status={typeof query.status === "string" ? query.status : undefined} />;
}

export default function VerifyEmailPage({ searchParams }: PageProps<"/[locale]/verify-email">) {
  const t = useTranslations("Auth.verify");
  return (
    <AuthLayout eyebrow={t("eyebrow")} title={t("title")}>
      <NotConfiguredNotice className="mb-6" />
      <Suspense fallback={<div className="h-80" aria-hidden="true" />}>
        <VerifyContent searchParams={searchParams} />
      </Suspense>
    </AuthLayout>
  );
}

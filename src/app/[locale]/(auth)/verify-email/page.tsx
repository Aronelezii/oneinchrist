import { CircleCheck, MailCheck, TriangleAlert } from "lucide-react";
import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { AuthShell } from "@/components/auth/auth-shell";
import { EmailRequestForm } from "@/components/auth/email-request-form";
import { NotConfiguredNotice } from "@/components/auth/not-configured-notice";
import { ButtonLink } from "@/components/shared/button-link";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { getPendingEmail } from "@/lib/auth/actions";
import { buildPrivatePageMetadata } from "@/lib/metadata";
import { accountRoutes, authRoutes } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[locale]/verify-email">): Promise<Metadata> {
  const { locale } = await params;
  return buildPrivatePageMetadata({ locale: locale as AppLocale, page: "verifyEmail" });
}

const linkClass = "font-semibold text-blue underline underline-offset-4";

function StateHeading({ icon: Icon, tone, title, body }: {
  icon: typeof MailCheck;
  tone: "info" | "success" | "warning";
  title: string;
  body: string;
}) {
  const toneClass = {
    info: "bg-navy/8 text-navy",
    success: "bg-success/12 text-success",
    warning: "bg-gold-soft text-[#8a6a22]",
  }[tone];
  return (
    <div>
      <span className={`flex size-12 items-center justify-center rounded-xl ${toneClass}`}>
        <Icon aria-hidden="true" className="size-6" />
      </span>
      <h2 className="mt-5 text-xl font-bold text-navy">{title}</h2>
      <p className="mt-2 leading-7 text-slate">{body}</p>
    </div>
  );
}

async function VerifyContent({ searchParams }: { searchParams: PageProps<"/[locale]/verify-email">["searchParams"] }) {
  const [query, pendingEmail, t] = await Promise.all([
    searchParams,
    getPendingEmail(),
    getTranslations("Auth.verify"),
  ]);

  if (query.status === "verified") {
    return (
      <div className="space-y-7">
        <StateHeading icon={CircleCheck} tone="success" title={t("verified.title")} body={t("verified.body")} />
        <ButtonLink href={accountRoutes.onboarding} arrow size="lg" className="w-full sm:w-auto">
          {t("verified.cta")}
        </ButtonLink>
      </div>
    );
  }

  const invalid = query.status === "invalid";
  const steps = t.raw("sent.steps") as string[];

  return (
    <div className="space-y-8">
      {invalid ? (
        <StateHeading icon={TriangleAlert} tone="warning" title={t("invalid.title")} body={t("invalid.body")} />
      ) : (
        <div>
          <StateHeading icon={MailCheck} tone="info" title={t("sent.title")} body={t("sent.body")} />
          {pendingEmail && (
            <p className="mt-3 inline-flex rounded-full bg-canvas px-3 py-1 text-sm font-medium text-navy">
              {t("sent.sentTo", { email: pendingEmail })}
            </p>
          )}
          <ol className="mt-6 space-y-3">
            {steps.map((step, i) => (
              <li key={step} className="flex gap-3 text-[0.95rem] text-ink">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-navy font-heading text-xs font-bold text-white">
                  {i + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
          <p className="mt-6 text-sm leading-6 text-slate">
            {t.rich("sent.already", {
              login: (chunks) => <Link href={authRoutes.login} className={linkClass}>{chunks}</Link>,
              reset: (chunks) => <Link href={authRoutes.forgotPassword} className={linkClass}>{chunks}</Link>,
            })}
          </p>
        </div>
      )}

      <div className="border-t border-line pt-7">
        <h2 className="font-heading text-lg font-bold text-navy">{t("resend.title")}</h2>
        <p className="mt-1 mb-5 text-[0.95rem] leading-7 text-slate">{t("resend.body")}</p>
        <EmailRequestForm
          kind="resend"
          defaultEmail={pendingEmail}
          variant="outline"
          submitLabel={t("resend.submit")}
          pendingLabel={t("resend.submitting")}
          successBody={t("resend.success")}
        />
      </div>
    </div>
  );
}

export default function VerifyEmailPage({ searchParams }: PageProps<"/[locale]/verify-email">) {
  const t = useTranslations("Auth.verify");
  return (
    <AuthShell eyebrow={t("eyebrow")} title={t("title")}>
      <NotConfiguredNotice className="mb-6" />
      <Suspense fallback={<div className="h-80" aria-hidden="true" />}>
        <VerifyContent searchParams={searchParams} />
      </Suspense>
    </AuthShell>
  );
}

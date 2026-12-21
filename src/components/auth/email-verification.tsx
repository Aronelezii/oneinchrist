import { CircleCheck, MailCheck, TriangleAlert } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { ButtonLink } from "@/components/shared/button-link";
import { Link } from "@/i18n/navigation";
import { getPendingEmail } from "@/lib/auth/actions";
import { getEmailVerification } from "@/lib/auth/session";
import { accountRoutes, authRoutes } from "@/lib/site";
import { cn } from "@/lib/utils";
import { EmailRequestForm } from "./email-request-form";

const linkClass = "font-semibold text-blue underline underline-offset-4";

/** Matches Supabase's default minimum interval between emails to one address. */
const RESEND_COOLDOWN_SECONDS = 60;

function StateHeading({
  icon: Icon,
  tone,
  title,
  body,
}: {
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

function StatusBadge({ verified, label, text }: { verified: boolean; label: string; text: string }) {
  return (
    <p className="mb-6 flex items-center gap-2 text-sm text-slate">
      {label}:
      <span
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-semibold",
          verified ? "bg-success/12 text-success" : "bg-gold-soft text-[#8a6a22]",
        )}
      >
        <span aria-hidden="true" className={cn("size-1.5 rounded-full", verified ? "bg-success" : "bg-gold")} />
        {text}
      </span>
    </p>
  );
}

/**
 * The /verify-email experience: instructions after sign-up, the result of a
 * verification link, and resending. "Verified" is only shown when Supabase
 * confirms it for the signed-in user; a `?status=verified` in the URL alone
 * proves nothing.
 */
export async function EmailVerification({ status }: { status?: string }) {
  const [pendingEmail, verification, t] = await Promise.all([
    getPendingEmail(),
    getEmailVerification(),
    getTranslations("Auth.verify"),
  ]);

  if (verification.verified) {
    return (
      <div className="space-y-7">
        <StatusBadge verified label={t("status.label")} text={t("status.verified")} />
        <StateHeading icon={CircleCheck} tone="success" title={t("verified.title")} body={t("verified.body")} />
        <ButtonLink href={accountRoutes.onboarding} arrow size="lg" className="w-full sm:w-auto">
          {t("verified.cta")}
        </ButtonLink>
      </div>
    );
  }

  const invalid = status === "invalid";
  const steps = t.raw("sent.steps") as string[];

  return (
    <div className="space-y-8">
      {invalid ? (
        <StateHeading icon={TriangleAlert} tone="warning" title={t("invalid.title")} body={t("invalid.body")} />
      ) : (
        <div>
          {pendingEmail && (
            <StatusBadge verified={false} label={t("status.label")} text={t("status.pending")} />
          )}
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
              login: (chunks) => (
                <Link href={authRoutes.login} className={linkClass}>
                  {chunks}
                </Link>
              ),
              reset: (chunks) => (
                <Link href={authRoutes.forgotPassword} className={linkClass}>
                  {chunks}
                </Link>
              ),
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
          cooldownSeconds={RESEND_COOLDOWN_SECONDS}
        />
      </div>

      <p className="text-center text-[0.95rem]">
        <Link href={authRoutes.login} className={linkClass}>
          {t("backToLogin")}
        </Link>
      </p>
    </div>
  );
}

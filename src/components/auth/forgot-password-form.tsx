"use client";

import { useTranslations } from "next-intl";
import { EmailRequestForm } from "./email-request-form";

/**
 * Requests a password-reset email. The response is the same whether or not
 * an account exists for the address.
 */
export function ForgotPasswordForm() {
  const t = useTranslations("Auth.forgot");
  return (
    <EmailRequestForm
      kind="reset"
      submitLabel={t("submit")}
      pendingLabel={t("submitting")}
      successTitle={t("success.title")}
      successBody={t("success.body")}
    />
  );
}

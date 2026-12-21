"use client";

import { useTranslations } from "next-intl";
import { useActionState } from "react";
import { FormError } from "@/components/auth/form-error";
import { FormAlert } from "@/components/forms/form-alert";
import { FormField, inputClass } from "@/components/forms/form-field";
import { PasswordInput } from "@/components/forms/password-input";
import { SubmitButton } from "@/components/forms/submit-button";
import { mergeErrors, useClientValidation } from "@/components/forms/use-client-validation";
import { Input } from "@/components/ui/input";
import { changeEmailAction, type ChangeEmailField } from "@/lib/account/actions";
import { idleState, type FormState } from "@/lib/auth/form-state";
import { changeEmailSchema } from "@/lib/validation/auth";

/**
 * Starts Supabase's email-change flow. Nothing changes until the link sent
 * to the new address (and, with secure email change, the current one) is
 * opened; /auth/confirm verifies it on the server.
 */
export function ChangeEmailForm() {
  const t = useTranslations("Account.settings.account");
  const tAuth = useTranslations("Auth.common");
  const [state, action] = useActionState(changeEmailAction, idleState as FormState<ChangeEmailField>);
  const validation = useClientValidation<ChangeEmailField>(changeEmailSchema);
  const errors = mergeErrors(validation.errors, state.fieldErrors);

  if (state.status === "success") {
    return (
      <FormAlert key={state.submittedAt} tone="success">
        {t("emailSuccess", { email: state.values?.email ?? "" })}
      </FormAlert>
    );
  }

  return (
    <form action={action} onSubmit={validation.onSubmit} noValidate className="max-w-md space-y-6">
      <FormError error={state.formError} hasFieldErrors={validation.hasErrors} />
      <FormField label={t("emailNew")} error={errors.email}>
        {(props) => (
          <Input
            {...props}
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            autoCapitalize="none"
            spellCheck={false}
            defaultValue={state.values?.email}
            placeholder={tAuth("emailPlaceholder")}
            onChange={() => validation.clear("email")}
            className={inputClass}
          />
        )}
      </FormField>
      <FormField label={t("emailPassword")} error={errors.currentPassword}>
        {(props) => (
          <PasswordInput
            {...props}
            name="currentPassword"
            autoComplete="current-password"
            onChange={() => validation.clear("currentPassword")}
          />
        )}
      </FormField>
      <SubmitButton pendingLabel={t("emailSubmitting")} size="default" variant="outline">
        {t("emailSubmit")}
      </SubmitButton>
    </form>
  );
}

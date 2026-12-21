"use client";

import { useTranslations } from "next-intl";
import { useActionState, useState } from "react";
import { FormField } from "@/components/forms/form-field";
import { PasswordChecklist } from "@/components/forms/password-checklist";
import { PasswordStrengthIndicator } from "./password-strength-indicator";
import { PasswordInput } from "@/components/forms/password-input";
import { SubmitButton } from "@/components/forms/submit-button";
import { mergeErrors, useClientValidation } from "@/components/forms/use-client-validation";
import { resetPasswordAction, type ResetField } from "@/lib/auth/actions";
import { idleState, type FormState } from "@/lib/auth/form-state";
import { resetPasswordSchema } from "@/lib/validation/auth";
import { FormError } from "./form-error";

export function ResetPasswordForm() {
  const t = useTranslations("Auth.reset");
  const [state, action] = useActionState(resetPasswordAction, idleState as FormState<ResetField>);
  const validation = useClientValidation<ResetField>(resetPasswordSchema);
  const errors = mergeErrors(validation.errors, state.fieldErrors);
  const [password, setPassword] = useState("");

  return (
    <form action={action} onSubmit={validation.onSubmit} noValidate className="space-y-6">
      <FormError error={state.formError} hasFieldErrors={validation.hasErrors} />
      <FormField label={t("password")} error={errors.password} hint={
          <div className="space-y-3">
            <PasswordStrengthIndicator password={password} />
            <PasswordChecklist password={password} />
          </div>
        }
      >
        {(props) => (
          <PasswordInput
            {...props}
            name="password"
            autoComplete="new-password"
            maxLength={72}
            onChange={(e) => {
              setPassword(e.target.value);
              validation.clear("password");
            }}
          />
        )}
      </FormField>
      <FormField label={t("confirmPassword")} error={errors.confirmPassword}>
        {(props) => (
          <PasswordInput
            {...props}
            name="confirmPassword"
            autoComplete="new-password"
            maxLength={72}
            onChange={() => validation.clear("confirmPassword")}
          />
        )}
      </FormField>
      <SubmitButton pendingLabel={t("submitting")} className="w-full">
        {t("submit")}
      </SubmitButton>
    </form>
  );
}

"use client";

import { LogOut } from "lucide-react";
import { useTranslations } from "next-intl";
import { useActionState, useState } from "react";
import { FormError } from "@/components/auth/form-error";
import { PasswordStrengthIndicator } from "@/components/auth/password-strength-indicator";
import { FormAlert } from "@/components/forms/form-alert";
import { FormField } from "@/components/forms/form-field";
import { PasswordChecklist } from "@/components/forms/password-checklist";
import { PasswordInput } from "@/components/forms/password-input";
import { SubmitButton } from "@/components/forms/submit-button";
import { mergeErrors, useClientValidation } from "@/components/forms/use-client-validation";
import { changePasswordAction, signOutEverywhereAction, type ChangePasswordField } from "@/lib/account/actions";
import { idleState, type FormState } from "@/lib/auth/form-state";
import { changePasswordSchema } from "@/lib/validation/auth";

export function ChangePasswordForm() {
  const t = useTranslations("Account.settings.security");
  const [state, action] = useActionState(changePasswordAction, idleState as FormState<ChangePasswordField>);
  const validation = useClientValidation<ChangePasswordField>(changePasswordSchema);
  const errors = mergeErrors(validation.errors, state.fieldErrors);
  const [password, setPassword] = useState("");

  return (
    <form action={action} onSubmit={validation.onSubmit} noValidate className="max-w-md space-y-6">
      <FormError error={state.formError} hasFieldErrors={validation.hasErrors} />
      {state.status === "success" && (
        <FormAlert key={state.submittedAt} tone="success">
          {t("success")}
        </FormAlert>
      )}
      <FormField label={t("currentPassword")} error={errors.currentPassword}>
        {(props) => (
          <PasswordInput {...props} name="currentPassword" autoComplete="current-password" onChange={() => validation.clear("currentPassword")} />
        )}
      </FormField>
      <FormField label={t("newPassword")} error={errors.password} hint={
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
          <PasswordInput {...props} name="confirmPassword" autoComplete="new-password" maxLength={72} onChange={() => validation.clear("confirmPassword")} />
        )}
      </FormField>
      <SubmitButton pendingLabel={t("submitting")} size="default">
        {t("submit")}
      </SubmitButton>
    </form>
  );
}

export function SignOutEverywhereForm() {
  const t = useTranslations("Account.settings.security");
  return (
    <form action={signOutEverywhereAction}>
      <SubmitButton pendingLabel={t("sessionsCta")} variant="outline" size="default">
        <LogOut aria-hidden="true" />
        {t("sessionsCta")}
      </SubmitButton>
    </form>
  );
}

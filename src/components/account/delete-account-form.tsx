"use client";

import { useTranslations } from "next-intl";
import { useActionState } from "react";
import { FormError } from "@/components/auth/form-error";
import { FormField, inputClass } from "@/components/forms/form-field";
import { PasswordInput } from "@/components/forms/password-input";
import { SubmitButton } from "@/components/forms/submit-button";
import { mergeErrors, useClientValidation } from "@/components/forms/use-client-validation";
import { Input } from "@/components/ui/input";
import { deleteAccountAction, type DeleteField } from "@/lib/account/actions";
import { idleState, type FormState } from "@/lib/auth/form-state";
import { DELETE_CONFIRMATION_WORD, deleteAccountSchema } from "@/lib/validation/auth";

export function DeleteAccountForm() {
  const t = useTranslations("Account.settings.account");
  const [state, action] = useActionState(deleteAccountAction, idleState as FormState<DeleteField>);
  const validation = useClientValidation<DeleteField>(deleteAccountSchema);
  const errors = mergeErrors(validation.errors, state.fieldErrors);

  return (
    <form action={action} onSubmit={validation.onSubmit} noValidate className="max-w-md space-y-6">
      <FormError error={state.formError} hasFieldErrors={validation.hasErrors} />
      <FormField label={t("password")} error={errors.password}>
        {(props) => (
          <PasswordInput {...props} name="password" autoComplete="current-password" onChange={() => validation.clear("password")} />
        )}
      </FormField>
      <FormField
        label={t.rich("confirmation", {
          word: DELETE_CONFIRMATION_WORD,
          strong: (chunks) => <strong>{chunks}</strong>,
        })}
        error={errors.confirmation}
      >
        {(props) => (
          <Input
            {...props}
            name="confirmation"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            onChange={() => validation.clear("confirmation")}
            className={`${inputClass} font-mono tracking-wider`}
          />
        )}
      </FormField>
      <SubmitButton
        pendingLabel={t("submitting")}
        size="default"
        className="bg-destructive text-white hover:bg-destructive/90"
      >
        {t("submit")}
      </SubmitButton>
    </form>
  );
}

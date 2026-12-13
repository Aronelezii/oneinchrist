"use client";

import { useTranslations } from "next-intl";
import { useActionState } from "react";
import { FormAlert } from "@/components/forms/form-alert";
import { FormField, inputClass } from "@/components/forms/form-field";
import { SubmitButton } from "@/components/forms/submit-button";
import { mergeErrors, useClientValidation } from "@/components/forms/use-client-validation";
import { Input } from "@/components/ui/input";
import { requestPasswordResetAction, resendVerificationAction } from "@/lib/auth/actions";
import { idleState, type FormState } from "@/lib/auth/form-state";
import { emailOnlySchema } from "@/lib/validation/auth";
import { FormError } from "./form-error";

const actions = {
  reset: requestPasswordResetAction,
  resend: resendVerificationAction,
};

/** Single-email form used for password reset and verification resend. */
export function EmailRequestForm({
  kind,
  defaultEmail,
  submitLabel,
  pendingLabel,
  successTitle,
  successBody,
  variant,
}: {
  kind: keyof typeof actions;
  defaultEmail?: string;
  submitLabel: string;
  pendingLabel: string;
  successTitle?: string;
  successBody: string;
  variant?: "default" | "outline";
}) {
  const t = useTranslations("Auth.common");
  const [state, action] = useActionState(actions[kind], idleState as FormState<"email">);
  const validation = useClientValidation<"email">(emailOnlySchema);
  const errors = mergeErrors(validation.errors, state.fieldErrors);

  if (state.status === "success" && kind === "reset") {
    return (
      <FormAlert tone="success" title={successTitle}>
        {successBody}
      </FormAlert>
    );
  }

  return (
    <form action={action} onSubmit={validation.onSubmit} noValidate className="space-y-5">
      <FormError error={state.formError} hasFieldErrors={validation.hasErrors} />
      {state.status === "success" && (
        <FormAlert key={state.submittedAt} tone="success" title={successTitle}>
          {successBody}
        </FormAlert>
      )}
      <FormField label={t("email")} error={errors.email}>
        {(props) => (
          <Input
            {...props}
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            autoCapitalize="none"
            spellCheck={false}
            defaultValue={state.values?.email ?? defaultEmail}
            placeholder={t("emailPlaceholder")}
            onChange={() => validation.clear("email")}
            className={inputClass}
          />
        )}
      </FormField>
      <SubmitButton pendingLabel={pendingLabel} variant={variant} className="w-full">
        {submitLabel}
      </SubmitButton>
    </form>
  );
}

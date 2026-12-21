"use client";

import { useTranslations } from "next-intl";
import { useActionState, useEffect, useState } from "react";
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
  cooldownSeconds = 0,
}: {
  kind: keyof typeof actions;
  defaultEmail?: string;
  submitLabel: string;
  pendingLabel: string;
  successTitle?: string;
  successBody: string;
  variant?: "default" | "outline";
  /** After a successful send, wait this long before allowing another. */
  cooldownSeconds?: number;
}) {
  const t = useTranslations("Auth.common");
  const [state, action] = useActionState(actions[kind], idleState as FormState<"email">);
  const validation = useClientValidation<"email">(emailOnlySchema);
  const errors = mergeErrors(validation.errors, state.fieldErrors);
  const tVerify = useTranslations("Auth.verify.resend");
  const cooldownUntil =
    cooldownSeconds > 0 && state.status === "success" && state.submittedAt
      ? state.submittedAt + cooldownSeconds * 1000
      : 0;
  const [now, setNow] = useState(0);
  useEffect(() => {
    if (!cooldownUntil) return;
    const timer = setInterval(() => {
      const current = Date.now();
      setNow(current);
      if (current >= cooldownUntil) clearInterval(timer);
    }, 500);
    return () => clearInterval(timer);
  }, [cooldownUntil]);
  // Until the first tick, the whole cooldown remains.
  const secondsLeft = cooldownUntil
    ? now > 0
      ? Math.max(0, Math.ceil((cooldownUntil - now) / 1000))
      : cooldownSeconds
    : 0;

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
      <SubmitButton pendingLabel={pendingLabel} variant={variant} className="w-full" disabled={secondsLeft > 0}>
        {submitLabel}
      </SubmitButton>
      {secondsLeft > 0 && (
        <p className="text-center text-sm text-slate tabular-nums" aria-live="polite">
          {tVerify("cooldown", { seconds: secondsLeft })}
        </p>
      )}
    </form>
  );
}

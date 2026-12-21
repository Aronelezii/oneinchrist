"use client";

import { useTranslations } from "next-intl";
import { useActionState, useState } from "react";
import { FormField, inputClass } from "@/components/forms/form-field";
import { NameFields } from "@/components/forms/name-fields";
import { PasswordChecklist } from "@/components/forms/password-checklist";
import { PasswordInput } from "@/components/forms/password-input";
import { SubmitButton } from "@/components/forms/submit-button";
import { mergeErrors, useClientValidation } from "@/components/forms/use-client-validation";
import { Input } from "@/components/ui/input";
import { Link } from "@/i18n/navigation";
import { signUpAction, type RegisterField } from "@/lib/auth/actions";
import { idleState, type FormState } from "@/lib/auth/form-state";
import { authRoutes, routes } from "@/lib/site";
import { registerSchema } from "@/lib/validation/auth";
import { ConsentCheckbox } from "./consent-checkbox";
import { FormError } from "./form-error";
import { PasswordStrengthIndicator } from "./password-strength-indicator";

const linkClass = "font-semibold text-blue underline underline-offset-4";

function fillTimeZone(input: HTMLInputElement | null) {
  if (!input || input.value) return;
  try {
    input.value = Intl.DateTimeFormat().resolvedOptions().timeZone ?? "";
  } catch {
    // Leave it empty; the account starts in UTC and can be changed later.
  }
}

export function RegisterForm() {
  const t = useTranslations("Auth");
  const [state, action] = useActionState(signUpAction, idleState as FormState<RegisterField>);
  const validation = useClientValidation<RegisterField>(registerSchema, {
    checkboxes: ["acceptTerms", "acceptPrivacy"],
  });
  const errors = mergeErrors(validation.errors, state.fieldErrors);
  const [password, setPassword] = useState("");

  return (
    <form action={action} onSubmit={validation.onSubmit} noValidate className="space-y-6">
      <FormError error={state.formError} hasFieldErrors={validation.hasErrors} />

      {/* The device's time zone, filled in by the browser; the server falls back to UTC. */}
      <input type="hidden" name="timezone" defaultValue="" ref={fillTimeZone} />

      <NameFields
        errors={errors}
        defaults={{ firstName: state.values?.firstName, lastName: state.values?.lastName }}
        onClear={validation.clear}
      />

      <FormField label={t("common.email")} error={errors.email} required>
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
            placeholder={t("common.emailPlaceholder")}
            onChange={() => validation.clear("email")}
            className={inputClass}
          />
        )}
      </FormField>

      <FormField
        label={t("register.password")}
        error={errors.password}
        required
        hint={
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

      <FormField label={t("register.confirmPassword")} error={errors.confirmPassword} required>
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

      <div className="space-y-4 rounded-xl bg-canvas p-4 sm:p-5">
        <ConsentCheckbox name="acceptTerms" error={errors.acceptTerms} onChange={() => validation.clear("acceptTerms")}>
          {t.rich("register.acceptTerms", {
            link: (chunks) => (
              <Link href={routes.terms} target="_blank" className={linkClass}>
                {chunks}
              </Link>
            ),
          })}
        </ConsentCheckbox>
        <ConsentCheckbox
          name="acceptPrivacy"
          error={errors.acceptPrivacy}
          onChange={() => validation.clear("acceptPrivacy")}
        >
          {t.rich("register.acceptPrivacy", {
            link: (chunks) => (
              <Link href={routes.privacy} target="_blank" className={linkClass}>
                {chunks}
              </Link>
            ),
          })}
        </ConsentCheckbox>
        <p className="text-sm leading-6 text-slate">{t("register.legalNote")}</p>
      </div>

      <SubmitButton pendingLabel={t("register.submitting")} className="w-full">
        {t("register.submit")}
      </SubmitButton>

      <p className="text-center text-[0.95rem] text-slate">
        {t("register.hasAccount")}{" "}
        <Link href={authRoutes.login} className="font-semibold text-blue underline-offset-4 hover:underline">
          {t("register.login")}
        </Link>
      </p>
    </form>
  );
}

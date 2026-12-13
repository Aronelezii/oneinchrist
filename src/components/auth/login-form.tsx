"use client";

import { useTranslations } from "next-intl";
import { useActionState } from "react";
import { FormField } from "@/components/forms/form-field";
import { PasswordInput } from "@/components/forms/password-input";
import { SubmitButton } from "@/components/forms/submit-button";
import { mergeErrors, useClientValidation } from "@/components/forms/use-client-validation";
import { inputClass } from "@/components/forms/form-field";
import { Input } from "@/components/ui/input";
import { Link } from "@/i18n/navigation";
import { signInAction, type LoginField } from "@/lib/auth/actions";
import { idleState, type FormState } from "@/lib/auth/form-state";
import { authRoutes } from "@/lib/site";
import { loginSchema } from "@/lib/validation/auth";
import { FormError } from "./form-error";

export function LoginForm({ next }: { next?: string }) {
  const t = useTranslations("Auth");
  const [state, action] = useActionState(signInAction, idleState as FormState<LoginField>);
  const validation = useClientValidation<LoginField>(loginSchema, { checkboxes: ["remember"] });
  const errors = mergeErrors(validation.errors, state.fieldErrors);

  return (
    <form action={action} onSubmit={validation.onSubmit} noValidate className="space-y-6">
      {next && <input type="hidden" name="next" value={next} />}
      <FormError error={state.formError} hasFieldErrors={validation.hasErrors}>
        {state.formError === "emailNotConfirmed" && (
          <>
            {" "}
            <Link href={authRoutes.verifyEmail} className="font-semibold underline underline-offset-4">
              {t("login.resend")}
            </Link>
          </>
        )}
      </FormError>

      <FormField label={t("common.email")} error={errors.email}>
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
        label={t("common.password")}
        error={errors.password}
        trailing={
          <Link
            href={authRoutes.forgotPassword}
            className="text-sm font-semibold text-blue underline-offset-4 hover:underline"
          >
            {t("login.forgot")}
          </Link>
        }
      >
        {(props) => (
          <PasswordInput
            {...props}
            name="password"
            autoComplete="current-password"
            onChange={() => validation.clear("password")}
          />
        )}
      </FormField>

      <label className="flex cursor-pointer items-center gap-3 text-[0.95rem] text-ink">
        <input
          type="checkbox"
          name="remember"
          defaultChecked
          className="size-5 cursor-pointer rounded border-line accent-navy"
        />
        {t("login.remember")}
      </label>

      <SubmitButton pendingLabel={t("login.submitting")} className="w-full">
        {t("login.submit")}
      </SubmitButton>

      <p className="text-center text-[0.95rem] text-slate">
        {t("login.noAccount")}{" "}
        <Link href={authRoutes.register} className="font-semibold text-blue underline-offset-4 hover:underline">
          {t("login.register")}
        </Link>
      </p>
    </form>
  );
}

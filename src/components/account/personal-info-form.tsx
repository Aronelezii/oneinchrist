"use client";

import { useTranslations } from "next-intl";
import { useActionState } from "react";
import { FormError } from "@/components/auth/form-error";
import { FormAlert } from "@/components/forms/form-alert";
import { FormField } from "@/components/forms/form-field";
import { NameFields } from "@/components/forms/name-fields";
import { SubmitButton } from "@/components/forms/submit-button";
import { mergeErrors, useClientValidation } from "@/components/forms/use-client-validation";
import { localeDefinitions } from "@/i18n/config";
import { updatePersonalInfoAction, type PersonalInfoField } from "@/lib/account/actions";
import type { TimeZoneOption } from "@/lib/account/timezones";
import { idleState, type FormState } from "@/lib/auth/form-state";
import { personalInfoSchema } from "@/lib/validation/profile";
import { selectClass } from "./profile-form";

export type PersonalInfoValues = {
  firstName: string;
  lastName: string | null;
  timezone: string;
  preferredLanguage: string;
};

export function PersonalInfoForm({
  initial,
  timeZones,
  localTime,
}: {
  initial: PersonalInfoValues;
  timeZones: TimeZoneOption[];
  /** Current time in the saved time zone, formatted on the server. */
  localTime: string;
}) {
  const t = useTranslations("Account");
  const [state, action] = useActionState(updatePersonalInfoAction, idleState as FormState<PersonalInfoField>);
  const validation = useClientValidation<PersonalInfoField>(personalInfoSchema);
  const errors = mergeErrors(validation.errors, state.fieldErrors);
  const values = state.values;
  const available = localeDefinitions.filter((l) => l.enabled);
  const planned = localeDefinitions.filter((l) => !l.enabled);

  return (
    <form action={action} onSubmit={validation.onSubmit} noValidate className="space-y-6">
      <FormError error={state.formError} hasFieldErrors={validation.hasErrors} />
      {state.status === "success" && (
        <FormAlert key={state.submittedAt} tone="success">
          {t("common.saved")}
        </FormAlert>
      )}

      <NameFields
        errors={errors}
        defaults={{
          firstName: values?.firstName ?? initial.firstName,
          lastName: values?.lastName ?? initial.lastName,
        }}
        onClear={validation.clear}
      />

      <div className="grid gap-6 sm:grid-cols-2">
        <FormField
          label={t("settings.account.timezone")}
          error={errors.timezone}
          hint={localTime ? t("settings.account.timezoneHint", { time: localTime }) : undefined}
        >
          {(props) => (
            <select
              {...props}
              name="timezone"
              defaultValue={values?.timezone ?? initial.timezone}
              onChange={() => validation.clear("timezone")}
              className={selectClass}
            >
              {timeZones.map((zone) => (
                <option key={zone.value} value={zone.value}>
                  {zone.label}
                </option>
              ))}
            </select>
          )}
        </FormField>

        <FormField
          label={t("settings.account.language")}
          error={errors.preferredLanguage}
          hint={t("settings.language.note")}
        >
          {(props) => (
            <select
              {...props}
              name="preferredLanguage"
              defaultValue={values?.preferredLanguage ?? initial.preferredLanguage}
              className={selectClass}
            >
              <optgroup label={t("settings.language.available")}>
                {available.map((l) => (
                  <option key={l.code} value={l.code} lang={l.code}>
                    {l.nativeName}
                  </option>
                ))}
              </optgroup>
              <optgroup label={t("settings.language.planned")}>
                {planned.map((l) => (
                  <option key={l.code} value={l.code} lang={l.code}>
                    {l.nativeName}
                  </option>
                ))}
              </optgroup>
            </select>
          )}
        </FormField>
      </div>

      <SubmitButton pendingLabel={t("common.saving")} size="default">
        {t("common.save")}
      </SubmitButton>
    </form>
  );
}

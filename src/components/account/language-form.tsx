"use client";

import { useTranslations } from "next-intl";
import { useActionState } from "react";
import { FormError } from "@/components/auth/form-error";
import { FormAlert } from "@/components/forms/form-alert";
import { FormField } from "@/components/forms/form-field";
import { SubmitButton } from "@/components/forms/submit-button";
import { localeDefinitions } from "@/i18n/config";
import { updateLanguageAction } from "@/lib/account/actions";
import { idleState } from "@/lib/auth/form-state";
import { selectClass } from "./profile-form";

export function LanguageForm({ initial }: { initial: string }) {
  const t = useTranslations("Account");
  const [state, action] = useActionState(updateLanguageAction, idleState);
  const available = localeDefinitions.filter((l) => l.enabled);
  const planned = localeDefinitions.filter((l) => !l.enabled);

  return (
    <form action={action} className="space-y-6">
      <FormError error={state.formError} />
      {state.status === "success" && (
        <FormAlert key={state.submittedAt} tone="success">
          {t("common.saved")}
        </FormAlert>
      )}
      <FormField
        label={t("settings.language.label")}
        error={state.fieldErrors?.preferredLanguage}
        hint={t("settings.language.note")}
        className="max-w-md"
      >
        {(props) => (
          <select {...props} name="preferredLanguage" defaultValue={initial} className={selectClass}>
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
      <SubmitButton pendingLabel={t("common.saving")} size="default">
        {t("common.save")}
      </SubmitButton>
    </form>
  );
}

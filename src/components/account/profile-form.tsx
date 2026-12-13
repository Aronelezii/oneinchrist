"use client";

import { useTranslations } from "next-intl";
import { useActionState, useState } from "react";
import { FormError } from "@/components/auth/form-error";
import { FormAlert } from "@/components/forms/form-alert";
import { FormField, inputClass } from "@/components/forms/form-field";
import { SubmitButton } from "@/components/forms/submit-button";
import { mergeErrors, useClientValidation } from "@/components/forms/use-client-validation";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { updateProfileAction, type ProfileField } from "@/lib/account/actions";
import { idleState, type FormState } from "@/lib/auth/form-state";
import { memberProfilePath, siteConfig } from "@/lib/site";
import { bioLimit, profileSchema } from "@/lib/validation/profile";
import { UsernameInput } from "./username-input";

export type ProfileFormValues = {
  fullName: string;
  username: string | null;
  bio: string | null;
  country: string | null;
  city: string | null;
};

export const selectClass =
  "h-12 w-full rounded-xl border border-input bg-white px-4 text-base text-ink outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20";

export type CountryOption = { code: string; name: string };

/**
 * `countries` is built on the server (see countryOptions) so names match
 * between server and browser, whose Intl data can differ.
 */
export function ProfileForm({ initial, countries }: { initial: ProfileFormValues; countries: CountryOption[] }) {
  const t = useTranslations("Account");
  const [state, action] = useActionState(updateProfileAction, idleState as FormState<ProfileField>);
  const validation = useClientValidation<ProfileField>(profileSchema);
  const errors = mergeErrors(validation.errors, state.fieldErrors);
  const [bio, setBio] = useState(state.values?.bio ?? initial.bio ?? "");
  const values = state.values;

  return (
    <form action={action} onSubmit={validation.onSubmit} noValidate className="space-y-6">
      <FormError error={state.formError} hasFieldErrors={validation.hasErrors} />
      {state.status === "success" && (
        <FormAlert key={state.submittedAt} tone="success">
          {t("common.saved")}
        </FormAlert>
      )}

      <div className="grid gap-6 sm:grid-cols-2">
        <FormField label={t("profileForm.fullName")} error={errors.fullName} required>
          {(props) => (
            <Input
              {...props}
              name="fullName"
              autoComplete="name"
              maxLength={80}
              defaultValue={values?.fullName ?? initial.fullName}
              onChange={() => validation.clear("fullName")}
              className={inputClass}
            />
          )}
        </FormField>

        <FormField
          label={t("profileForm.username")}
          error={errors.username}
          required
        >
          {(props) => (
            <UsernameInput
              controlProps={props}
              defaultValue={values?.username ?? initial.username ?? ""}
              currentUsername={initial.username}
              onChange={() => validation.clear("username")}
            />
          )}
        </FormField>
      </div>
      {initial.username && (
        <p className="-mt-3 text-sm text-slate">
          {t("profileForm.usernameHint", { url: `${siteConfig.url.replace(/^https?:\/\//, "")}${memberProfilePath(initial.username)}` })}
        </p>
      )}

      <FormField
        label={t("profileForm.bio")}
        error={errors.bio}
        optionalLabel={t("common.optional")}
        trailing={
          <span className="text-xs text-slate tabular-nums" aria-live="polite">
            {t("profileForm.bioCount", { count: bio.length, max: bioLimit })}
          </span>
        }
      >
        {(props) => (
          <Textarea
            {...props}
            name="bio"
            rows={4}
            maxLength={bioLimit}
            value={bio}
            placeholder={t("profileForm.bioPlaceholder")}
            onChange={(e) => {
              setBio(e.target.value);
              validation.clear("bio");
            }}
            className="min-h-28 rounded-xl border-input bg-white px-4 py-3 text-base shadow-none md:text-base"
          />
        )}
      </FormField>

      <div className="grid gap-6 sm:grid-cols-2">
        <FormField label={t("profileForm.country")} error={errors.country} optionalLabel={t("common.optional")}>
          {(props) => (
            <select
              {...props}
              name="country"
              autoComplete="country"
              defaultValue={values?.country ?? initial.country ?? ""}
              className={selectClass}
            >
              <option value="">{t("profileForm.countryNone")}</option>
              {countries.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.name}
                </option>
              ))}
            </select>
          )}
        </FormField>
        <FormField label={t("profileForm.city")} error={errors.city} optionalLabel={t("common.optional")}>
          {(props) => (
            <Input
              {...props}
              name="city"
              autoComplete="address-level2"
              maxLength={80}
              defaultValue={values?.city ?? initial.city ?? ""}
              onChange={() => validation.clear("city")}
              className={inputClass}
            />
          )}
        </FormField>
      </div>

      <SubmitButton pendingLabel={t("common.saving")} size="default">
        {t("common.save")}
      </SubmitButton>
    </form>
  );
}

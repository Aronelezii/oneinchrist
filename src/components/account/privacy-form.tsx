"use client";

import { Globe2, Lock, UsersRound } from "lucide-react";
import { useTranslations } from "next-intl";
import { useActionState, useState } from "react";
import { FormError } from "@/components/auth/form-error";
import { FormAlert } from "@/components/forms/form-alert";
import { SubmitButton } from "@/components/forms/submit-button";
import { SwitchField } from "@/components/forms/switch-field";
import { updatePrivacyAction } from "@/lib/account/actions";
import { idleState } from "@/lib/auth/form-state";
import type { ProfileVisibility } from "@/lib/supabase/database.types";
import { visibilityOptions } from "@/lib/validation/profile";
import { cn } from "@/lib/utils";

const icons = { public: Globe2, members: UsersRound, private: Lock } as const;

export function PrivacyForm({
  initial,
}: {
  initial: { visibility: ProfileVisibility; showBio: boolean; showCountry: boolean; discoverable: boolean };
}) {
  const t = useTranslations("Account");
  const [state, action] = useActionState(updatePrivacyAction, idleState);
  const [visibility, setVisibility] = useState(initial.visibility);
  const [discoverable, setDiscoverable] = useState(initial.discoverable);
  const canDiscover = visibility === "public";

  return (
    <form action={action} className="space-y-8">
      <FormError error={state.formError} />
      {state.status === "success" && (
        <FormAlert key={state.submittedAt} tone="success">
          {t("common.saved")}
        </FormAlert>
      )}

      <fieldset>
        <legend className="font-heading text-lg font-bold text-navy">{t("settings.privacy.visibility")}</legend>
        <div className="mt-4 grid gap-3">
          {visibilityOptions.map((option) => {
            const Icon = icons[option];
            const selected = visibility === option;
            return (
              <label
                key={option}
                className={cn(
                  "flex cursor-pointer items-start gap-4 rounded-xl border p-4 transition-colors has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/50 sm:p-5",
                  selected ? "border-navy bg-navy/[0.03]" : "border-line bg-white hover:border-navy/30",
                )}
              >
                <input
                  type="radio"
                  name="profileVisibility"
                  value={option}
                  checked={selected}
                  onChange={() => setVisibility(option)}
                  className="mt-1 size-4.5 shrink-0 accent-navy"
                />
                <Icon aria-hidden="true" className={cn("mt-0.5 size-5 shrink-0", selected ? "text-navy" : "text-slate")} />
                <span>
                  <span className="block font-heading font-semibold text-navy">{t(`visibility.${option}.label`)}</span>
                  <span className="mt-0.5 block text-sm leading-6 text-slate">{t(`visibility.${option}.description`)}</span>
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <fieldset>
        <legend className="font-heading text-lg font-bold text-navy">{t("settings.privacy.fields")}</legend>
        <div className="mt-1 divide-y divide-line">
          <SwitchField
            name="showBio"
            label={t("settings.privacy.showBio")}
            hint={t("settings.privacy.showBioHint")}
            defaultChecked={initial.showBio}
          />
          <SwitchField
            name="showCountry"
            label={t("settings.privacy.showCountry")}
            hint={t("settings.privacy.showCountryHint")}
            defaultChecked={initial.showCountry}
          />
          <SwitchField
            name="discoverable"
            label={t("settings.privacy.discoverable")}
            hint={t("settings.privacy.discoverableHint")}
            checked={canDiscover && discoverable}
            onCheckedChange={setDiscoverable}
            disabled={!canDiscover}
          />
        </div>
        <p className="mt-2 text-sm leading-6 text-slate">{t("settings.privacy.alwaysPrivate")}</p>
      </fieldset>

      <SubmitButton pendingLabel={t("common.saving")} size="default">
        {t("common.save")}
      </SubmitButton>
    </form>
  );
}

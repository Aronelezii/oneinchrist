"use client";

import { useTranslations } from "next-intl";
import { useActionState } from "react";
import { FormError } from "@/components/auth/form-error";
import { FormAlert } from "@/components/forms/form-alert";
import { SubmitButton } from "@/components/forms/submit-button";
import { SwitchField } from "@/components/forms/switch-field";
import { updateNotificationsAction } from "@/lib/account/actions";
import { idleState } from "@/lib/auth/form-state";

export function NotificationsForm({ initial }: { initial: { email: boolean; inApp: boolean } }) {
  const t = useTranslations("Account");
  const [state, action] = useActionState(updateNotificationsAction, idleState);
  return (
    <form action={action} className="space-y-6">
      <FormError error={state.formError} />
      {state.status === "success" && (
        <FormAlert key={state.submittedAt} tone="success">
          {t("common.saved")}
        </FormAlert>
      )}
      <FormAlert tone="info">{t("settings.notifications.note")}</FormAlert>
      <div className="divide-y divide-line">
        <SwitchField
          name="emailNotifications"
          label={t("settings.notifications.email")}
          hint={t("settings.notifications.emailHint")}
          defaultChecked={initial.email}
        />
        <SwitchField
          name="inAppNotifications"
          label={t("settings.notifications.inApp")}
          hint={t("settings.notifications.inAppHint")}
          defaultChecked={initial.inApp}
        />
      </div>
      <SubmitButton pendingLabel={t("common.saving")} size="default">
        {t("common.save")}
      </SubmitButton>
    </form>
  );
}

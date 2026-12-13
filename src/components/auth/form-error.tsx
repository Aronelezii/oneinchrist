"use client";

import { useTranslations } from "next-intl";
import { FormAlert } from "@/components/forms/form-alert";
import type { AuthErrorKey } from "@/lib/auth/form-state";

/** Form-level error from a Server Action, or a summary of field errors. */
export function FormError({
  error,
  hasFieldErrors,
  children,
}: {
  error?: AuthErrorKey;
  hasFieldErrors?: boolean;
  children?: React.ReactNode;
}) {
  const t = useTranslations("Auth.errors");
  const tValidation = useTranslations("Validation");
  if (error) {
    return (
      <FormAlert tone="error">
        {t(error)}
        {children}
      </FormAlert>
    );
  }
  if (hasFieldErrors) return <FormAlert tone="error">{tValidation("summary")}</FormAlert>;
  return null;
}

"use client";

import { CircleAlert } from "lucide-react";
import { useTranslations } from "next-intl";
import { nameRules, passwordPolicy, DELETE_CONFIRMATION_WORD } from "@/lib/validation/auth";
import { bioLimit } from "@/lib/validation/profile";
import type { ValidationKey } from "@/lib/validation/shared";

export const validationArgs = {
  min: passwordPolicy.min,
  max: passwordPolicy.max,
  bioMax: bioLimit,
  nameMax: nameRules.max,
  word: DELETE_CONFIRMATION_WORD,
};

/** Inline field error, linked to its input with aria-describedby. */
export function ValidationMessage({ id, error }: { id: string; error?: ValidationKey }) {
  const t = useTranslations("Validation");
  if (!error) return null;
  return (
    <p id={id} className="mt-2 flex items-start gap-1.5 text-sm font-medium text-destructive">
      <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      {t(error, validationArgs)}
    </p>
  );
}

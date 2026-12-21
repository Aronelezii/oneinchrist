"use client";

import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import { nameRules } from "@/lib/validation/auth";
import type { ValidationKey } from "@/lib/validation/shared";
import { FormField, inputClass } from "./form-field";

type NameField = "firstName" | "lastName";

/** First and last name side by side (stacked on small screens). */
export function NameFields({
  errors,
  defaults,
  onClear,
}: {
  errors: Partial<Record<NameField, ValidationKey>>;
  defaults?: Partial<Record<NameField, string | null | undefined>>;
  onClear: (field: NameField) => void;
}) {
  const t = useTranslations("Auth.names");
  const fields = [
    { name: "firstName", autoComplete: "given-name" },
    { name: "lastName", autoComplete: "family-name" },
  ] as const;

  return (
    <div className="grid gap-6 sm:grid-cols-2">
      {fields.map((field) => (
        <FormField key={field.name} label={t(field.name)} error={errors[field.name]} required>
          {(props) => (
            <Input
              {...props}
              name={field.name}
              autoComplete={field.autoComplete}
              maxLength={nameRules.max}
              defaultValue={defaults?.[field.name] ?? undefined}
              onChange={() => onClear(field.name)}
              className={inputClass}
            />
          )}
        </FormField>
      ))}
    </div>
  );
}

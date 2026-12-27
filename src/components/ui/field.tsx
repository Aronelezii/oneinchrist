"use client";

import { Field as BaseField } from "@base-ui/react/field";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type FieldProps = {
  label: string;
  /** Help shown below the control. */
  hint?: string;
  /** Marks the control invalid and replaces the hint. */
  error?: string;
  disabled?: boolean;
  className?: string;
  /** One Input or Textarea. It is connected to the label and messages. */
  children: ReactNode;
};

export function Field({ label, hint, error, disabled, className, children }: FieldProps) {
  return (
    <BaseField.Root invalid={Boolean(error)} disabled={disabled} className={cn("grid gap-1.5", className)}>
      <BaseField.Label className="text-body-sm font-medium text-ink">{label}</BaseField.Label>
      {children}
      {hint && !error && <BaseField.Description className="text-caption text-ink-muted">{hint}</BaseField.Description>}
      {error && (
        <BaseField.Error match className="text-caption font-medium text-danger">
          {error}
        </BaseField.Error>
      )}
    </BaseField.Root>
  );
}

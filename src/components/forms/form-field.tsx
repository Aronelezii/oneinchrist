"use client";

import { useId } from "react";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import type { ValidationKey } from "@/lib/validation/shared";
import { ValidationMessage } from "./validation-message";

export const inputClass =
  "h-12 rounded-xl border-input bg-white px-4 text-base shadow-none md:text-base";
export const labelClass = "font-heading text-sm font-semibold text-navy";

export type ControlProps = {
  id: string;
  "aria-invalid"?: true;
  "aria-describedby"?: string;
};

/**
 * Label, control, hint and error for one form field. The control is rendered
 * by `children`, which receives the ids and ARIA attributes to spread.
 */
export function FormField({
  label,
  error,
  hint,
  optionalLabel,
  required,
  trailing,
  className,
  children,
}: {
  label: React.ReactNode;
  error?: ValidationKey;
  hint?: React.ReactNode;
  optionalLabel?: string;
  required?: boolean;
  trailing?: React.ReactNode;
  className?: string;
  children: (props: ControlProps) => React.ReactNode;
}) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(" ") || undefined;

  return (
    <div className={className}>
      <div className="flex items-baseline justify-between gap-3">
        <Label htmlFor={id} className={labelClass}>
          {label}
          {required && (
            <span aria-hidden="true" className="text-destructive">
              *
            </span>
          )}
          {optionalLabel && <span className="font-sans text-xs font-normal text-slate">({optionalLabel})</span>}
        </Label>
        {trailing}
      </div>
      <div className="mt-2">
        {children({ id, "aria-invalid": error ? true : undefined, "aria-describedby": describedBy })}
      </div>
      {hint && (
        <div id={hintId} className={cn("mt-2 text-sm leading-6 text-slate")}>
          {hint}
        </div>
      )}
      <ValidationMessage id={errorId} error={error} />
    </div>
  );
}

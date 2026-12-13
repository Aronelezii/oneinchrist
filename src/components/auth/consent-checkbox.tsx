"use client";

import { useId } from "react";
import type { ValidationKey } from "@/lib/validation/shared";
import { ValidationMessage } from "@/components/forms/validation-message";

export function ConsentCheckbox({
  name,
  error,
  onChange,
  children,
}: {
  name: string;
  error?: ValidationKey;
  onChange?: () => void;
  children: React.ReactNode;
}) {
  const id = useId();
  return (
    <div>
      <div className="flex items-start gap-3">
        <input
          id={id}
          type="checkbox"
          name={name}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          onChange={onChange}
          className="mt-0.5 size-5 shrink-0 cursor-pointer rounded border-line accent-navy aria-invalid:outline-2 aria-invalid:outline-destructive"
        />
        <label htmlFor={id} className="cursor-pointer text-[0.95rem] leading-6 text-ink">
          {children}
        </label>
      </div>
      <ValidationMessage id={`${id}-error`} error={error} />
    </div>
  );
}

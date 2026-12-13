"use client";

import { useId } from "react";
import { cn } from "@/lib/utils";

/** A labelled on/off switch backed by a native checkbox, so it submits with forms. */
export function SwitchField({
  name,
  label,
  hint,
  defaultChecked,
  checked,
  onCheckedChange,
  disabled,
}: {
  name: string;
  label: string;
  hint?: string;
  defaultChecked?: boolean;
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
}) {
  const id = useId();
  return (
    <div className={cn("flex items-start justify-between gap-6 py-5", disabled && "opacity-60")}>
      <div>
        <label htmlFor={id} className="font-heading font-semibold text-navy">
          {label}
        </label>
        {hint && (
          <p id={`${id}-hint`} className="mt-1 text-sm leading-6 text-slate">
            {hint}
          </p>
        )}
      </div>
      <span className="relative mt-0.5 inline-flex shrink-0">
        <input
          id={id}
          name={name}
          type="checkbox"
          role="switch"
          defaultChecked={defaultChecked}
          checked={checked}
          onChange={onCheckedChange ? (e) => onCheckedChange(e.target.checked) : undefined}
          disabled={disabled}
          aria-describedby={hint ? `${id}-hint` : undefined}
          className="peer h-7 w-12 cursor-pointer appearance-none rounded-full bg-line transition-colors checked:bg-navy focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none disabled:cursor-not-allowed"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1 left-1 size-5 rounded-full bg-white shadow-sm transition-transform peer-checked:translate-x-5 motion-reduce:transition-none"
        />
      </span>
    </div>
  );
}

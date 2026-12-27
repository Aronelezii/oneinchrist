"use client";

import { cn } from "@/lib/cn";

export type FilterChipsProps<T extends string> = {
  /** Names the group for screen readers. */
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
};

/** One choice from a short list. Scrolls sideways on phones and wraps from there up. */
export function FilterChips<T extends string>({ label, options, value, onChange, className }: FilterChipsProps<T>) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn("-mx-5 flex gap-2 overflow-x-auto px-5 py-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0", className)}
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className="min-h-11 shrink-0 cursor-pointer rounded-full border border-line-strong bg-surface px-4 text-body-sm font-medium whitespace-nowrap transition-colors hover:border-primary hover:text-primary aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-on-dark"
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

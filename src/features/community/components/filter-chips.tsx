"use client";

import { cn } from "@/lib/cn";

export type FilterChipsProps<T extends string> = {
  /** Names the group for screen readers. */
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  /** "sm" for a narrow panel. It stays full height on touch screens, and always wraps. */
  size?: "sm" | "md";
  className?: string;
};

/** One choice from a short list. Scrolls sideways on phones and wraps from there up. */
export function FilterChips<T extends string>({ label, options, value, onChange, size = "md", className }: FilterChipsProps<T>) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn(
        "flex",
        size === "sm" ? "flex-wrap gap-1.5" : "-mx-5 gap-2 overflow-x-auto px-5 py-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0",
        className,
      )}
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className={cn(
            "shrink-0 cursor-pointer rounded-full border border-line-strong bg-surface text-body-sm font-medium whitespace-nowrap transition-colors hover:border-primary hover:text-primary aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-on-dark",
            size === "sm" ? "min-h-9 px-3 pointer-coarse:min-h-11" : "min-h-11 px-4",
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

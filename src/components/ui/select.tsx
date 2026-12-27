"use client";

import { Field as BaseField } from "@base-ui/react/field";
import { ChevronDown } from "lucide-react";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";
import { controlStyles } from "./control-styles";

export type SelectProps = Omit<ComponentProps<"select">, "children"> & {
  options: readonly { value: string; label: string }[];
};

/** The device's own list, which works best on phones. Place inside a Field, or pass aria-label. */
export function Select({ options, className, ...props }: SelectProps) {
  return (
    <span className="relative block">
      <BaseField.Control
        render={
          <select {...props} className={cn(controlStyles, "h-11 cursor-pointer appearance-none pe-10", className)}>
            {options.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        }
      />
      <ChevronDown aria-hidden="true" className="pointer-events-none absolute end-3 top-3 size-5 text-ink-muted" />
    </span>
  );
}

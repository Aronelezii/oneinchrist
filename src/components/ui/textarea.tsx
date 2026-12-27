"use client";

import { Field as BaseField } from "@base-ui/react/field";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";
import { controlStyles } from "./control-styles";

export type TextareaProps = Omit<ComponentProps<typeof BaseField.Control>, "className" | "render"> & {
  className?: string;
  rows?: number;
};

/** Place inside a Field for its label, or pass aria-label. */
export function Textarea({ className, rows = 4, ...props }: TextareaProps) {
  return (
    <BaseField.Control
      render={<textarea rows={rows} />}
      className={cn(controlStyles, "resize-y py-2.5", className)}
      {...props}
    />
  );
}

"use client";

import { Input as BaseInput } from "@base-ui/react/input";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";
import { controlStyles } from "./control-styles";

export type InputProps = Omit<ComponentProps<typeof BaseInput>, "className"> & { className?: string };

/** Place inside a Field for its label, or pass aria-label. */
export function Input({ className, ...props }: InputProps) {
  return <BaseInput className={cn(controlStyles, "h-11", className)} {...props} />;
}

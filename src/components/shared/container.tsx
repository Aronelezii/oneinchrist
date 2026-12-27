import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

const widths = { page: "max-w-page", content: "max-w-content", reading: "max-w-reading" } as const;

export type ContainerProps = ComponentProps<"div"> & { width?: keyof typeof widths };

/** Centres content and sets the page's side margins. */
export function Container({ width = "page", className, ...props }: ContainerProps) {
  return <div className={cn("mx-auto w-full px-5 sm:px-8", widths[width], className)} {...props} />;
}

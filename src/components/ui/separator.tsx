import { cn } from "@/lib/cn";

export type SeparatorProps = {
  orientation?: "horizontal" | "vertical";
  /** False when the line separates content that assistive technology should hear as separate. */
  decorative?: boolean;
  className?: string;
};

export function Separator({ orientation = "horizontal", decorative = true, className }: SeparatorProps) {
  return (
    <div
      role={decorative ? "none" : "separator"}
      aria-orientation={decorative ? undefined : orientation}
      className={cn("shrink-0 bg-line", orientation === "horizontal" ? "h-px w-full" : "w-px self-stretch", className)}
    />
  );
}

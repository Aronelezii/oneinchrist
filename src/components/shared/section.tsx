import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const tones = {
  canvas: "bg-canvas text-ink",
  white: "bg-white text-ink",
  navy: "bg-navy-deep text-white",
} as const;

type SectionProps = ComponentProps<"section"> & {
  tone?: keyof typeof tones;
  spacing?: "default" | "compact" | "none";
};

export function Section({
  tone = "canvas",
  spacing = "default",
  className,
  ...props
}: SectionProps) {
  return (
    <section
      className={cn(
        "relative",
        tones[tone],
        spacing === "default" && "py-20 sm:py-24 lg:py-32",
        spacing === "compact" && "py-14 sm:py-18",
        className,
      )}
      {...props}
    />
  );
}

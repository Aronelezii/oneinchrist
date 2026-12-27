import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

const cardVariants = cva("rounded-lg", {
  variants: {
    variant: {
      outlined: "border bg-surface",
      raised: "bg-surface shadow-raised",
      muted: "bg-surface-muted",
    },
    padding: { none: "", md: "p-5 sm:p-6", lg: "p-6 sm:p-8" },
  },
  defaultVariants: { variant: "outlined", padding: "md" },
});

export type CardProps = ComponentProps<"div"> & VariantProps<typeof cardVariants>;

export function Card({ className, variant, padding, ...props }: CardProps) {
  return <div className={cn(cardVariants({ variant, padding }), className)} {...props} />;
}

export function CardTitle({ as: Heading = "h3", className, ...props }: ComponentProps<"h3"> & { as?: "h2" | "h3" | "h4" }) {
  return <Heading className={cn("text-heading-4", className)} {...props} />;
}

export function CardFooter({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("mt-5 flex flex-wrap items-center gap-3", className)} {...props} />;
}

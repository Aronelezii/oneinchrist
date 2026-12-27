import { cva, type VariantProps } from "class-variance-authority";
import { LoaderCircle } from "lucide-react";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

export const buttonVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-md border border-transparent text-center font-medium transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-55 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary: "bg-primary text-on-dark enabled:hover:bg-primary-hover [a&]:hover:bg-primary-hover active:bg-forest",
        secondary: "bg-sage-soft text-forest enabled:hover:bg-sage [a&]:hover:bg-sage active:bg-sage",
        outline:
          "border-line-strong bg-surface text-ink enabled:hover:border-primary enabled:hover:text-primary [a&]:hover:border-primary [a&]:hover:text-primary active:bg-surface-muted",
        ghost: "text-ink enabled:hover:bg-surface-muted [a&]:hover:bg-surface-muted active:bg-sage-soft",
        danger: "bg-danger text-on-dark enabled:hover:bg-danger-hover [a&]:hover:bg-danger-hover active:bg-danger-hover",
      },
      size: {
        sm: "min-h-9 px-3 py-1.5 text-body-sm [&_svg]:size-4",
        md: "min-h-11 px-4.5 py-2 text-body-sm [&_svg]:size-4.5",
        lg: "min-h-13 px-6 py-3 text-body [&_svg]:size-5",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export type ButtonVariantProps = VariantProps<typeof buttonVariants>;

export type ButtonProps = ComponentProps<"button"> &
  ButtonVariantProps & {
    /** Shows a spinner and blocks clicks while work is under way. */
    loading?: boolean;
  };

export function Button({ className, variant, size, loading = false, disabled, children, type = "button", ...props }: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    >
      {loading && <LoaderCircle aria-hidden="true" className="animate-spin" />}
      {children}
    </button>
  );
}

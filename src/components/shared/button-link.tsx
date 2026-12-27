import type { ComponentProps } from "react";
import { buttonVariants, type ButtonVariantProps } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/cn";

export type ButtonLinkProps = ComponentProps<typeof Link> & ButtonVariantProps;

/** A link that looks like a Button. Use it to go somewhere, and Button to do something. */
export function ButtonLink({ variant, size, className, ...props }: ButtonLinkProps) {
  return <Link className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}

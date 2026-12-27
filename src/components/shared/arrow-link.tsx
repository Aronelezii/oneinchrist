import { ArrowRight } from "lucide-react";
import type { ComponentProps } from "react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/cn";

/** A text link that leads onward. It takes its colour from the text around it. */
export function ArrowLink({ className, children, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link
      className={cn("group/arrow inline-flex min-h-11 items-center gap-2 font-medium underline-offset-4 hover:underline", className)}
      {...props}
    >
      {children}
      <ArrowRight
        aria-hidden="true"
        className="size-4.5 shrink-0 transition-transform duration-200 group-hover/arrow:translate-x-1 rtl:rotate-180 rtl:group-hover/arrow:-translate-x-1"
      />
    </Link>
  );
}

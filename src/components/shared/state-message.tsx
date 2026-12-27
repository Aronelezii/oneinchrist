import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type StateMessageProps = {
  title: string;
  description?: string;
  icon?: LucideIcon;
  /** One Button or ButtonLink that moves the person forward. */
  action?: ReactNode;
  /** Use h1 when the message is the whole page. */
  headingLevel?: "h1" | "h2" | "h3";
  className?: string;
};

/** Shared frame of EmptyState and ErrorState. */
export function StateMessage({
  title,
  description,
  icon: Icon,
  action,
  headingLevel: Heading = "h2",
  className,
  tone,
  role,
}: StateMessageProps & { tone: "neutral" | "danger"; role?: "alert" }) {
  return (
    <div role={role} className={cn("rounded-lg border bg-surface px-6 py-10 sm:px-10 sm:py-14", className)}>
      {Icon && (
        <Icon
          aria-hidden="true"
          strokeWidth={1.75}
          className={cn("mb-5 size-8", tone === "danger" ? "text-danger" : "text-primary")}
        />
      )}
      <Heading className="text-heading-2">{title}</Heading>
      {description && <p className="mt-2 max-w-reading text-ink-muted">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

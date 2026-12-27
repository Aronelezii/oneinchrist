import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type PageHeaderProps = {
  title: string;
  description?: string;
  /** Buttons for the page as a whole. */
  actions?: ReactNode;
  className?: string;
};

/** The top of a page. It holds the page's only h1. */
export function PageHeader({ title, description, actions, className }: PageHeaderProps) {
  return (
    <header className={cn("flex flex-wrap items-end justify-between gap-x-8 gap-y-5", className)}>
      <div className="min-w-0">
        <h1 className="text-heading-1">{title}</h1>
        {description && <p className="mt-2 max-w-reading text-ink-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
    </header>
  );
}

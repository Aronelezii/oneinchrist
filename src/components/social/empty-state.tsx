import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/** Friendly message when a list has nothing to show, or failed to load. */
export function EmptyState({
  icon: Icon,
  title,
  children,
  action,
  tone = "default",
  className,
}: {
  icon: LucideIcon;
  title: string;
  children?: React.ReactNode;
  action?: React.ReactNode;
  tone?: "default" | "error";
  className?: string;
}) {
  return (
    <div
      role={tone === "error" ? "alert" : undefined}
      className={cn("rounded-2xl border border-dashed border-line bg-white px-6 py-12 text-center sm:px-10", className)}
    >
      <span
        className={cn(
          "mx-auto flex size-12 items-center justify-center rounded-full",
          tone === "error" ? "bg-destructive/8 text-destructive" : "bg-gold-soft/60 text-[#7a5f22]",
        )}
      >
        <Icon aria-hidden="true" className="size-5.5" />
      </span>
      <p className="mt-4 font-heading text-lg font-bold text-navy">{title}</p>
      {children && <div className="mx-auto mt-2 max-w-md leading-7 text-slate">{children}</div>}
      {action && <div className="mt-6 flex flex-wrap justify-center gap-3">{action}</div>}
    </div>
  );
}

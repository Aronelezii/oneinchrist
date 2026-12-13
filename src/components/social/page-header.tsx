import { cn } from "@/lib/utils";

/** Heading row of a social page. */
export function SocialPageHeader({
  title,
  description,
  actions,
  className,
  eyebrow,
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
  eyebrow?: React.ReactNode;
}) {
  return (
    <div className={cn("mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between", className)}>
      <div className="min-w-0">
        {eyebrow && <p className="font-heading text-xs font-bold tracking-[0.14em] text-[#9a7a33] uppercase">{eyebrow}</p>}
        <h1 className="mt-1 truncate text-2xl font-extrabold text-navy sm:text-3xl">{title}</h1>
        {description && <p className="mt-2 max-w-2xl leading-7 text-slate">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

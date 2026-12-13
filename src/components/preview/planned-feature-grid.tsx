import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export type PlannedFeature = {
  key: string;
  icon: LucideIcon;
  title: string;
  description: string;
};

/** Grid of features that are planned but not yet available. */
export function PlannedFeatureGrid({
  features,
  badge,
  className,
}: {
  features: PlannedFeature[];
  /** Translated "Planned" label shown on every card. */
  badge: string;
  className?: string;
}) {
  return (
    <ul className={cn("grid gap-4 sm:grid-cols-2 lg:grid-cols-3", className)}>
      {features.map(({ key, icon: Icon, title, description }) => (
        <li
          key={key}
          className="flex flex-col rounded-2xl border border-line bg-white p-6 shadow-soft transition-shadow duration-300 hover:shadow-lift sm:p-7"
        >
          <div className="flex items-center justify-between gap-3">
            <span className="flex size-11 items-center justify-center rounded-xl bg-navy text-white">
              <Icon aria-hidden="true" className="size-5" />
            </span>
            <span className="rounded-full border border-line px-2.5 py-1 font-heading text-[0.7rem] font-bold tracking-wider text-slate uppercase">
              {badge}
            </span>
          </div>
          <h3 className="mt-6 text-lg font-bold text-navy">{title}</h3>
          <p className="mt-2 text-[0.95rem] leading-7 text-slate">{description}</p>
        </li>
      ))}
    </ul>
  );
}

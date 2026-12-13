import type { LucideIcon } from "lucide-react";

export type ValueItem = { key: string; icon: LucideIcon; title: string; description: string };

/** Compact list of principles or commitments with icons. */
export function ValueList({ items }: { items: ValueItem[] }) {
  return (
    <ul className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
      {items.map(({ key, icon: Icon, title, description }) => (
        <li key={key} className="flex gap-4">
          <Icon aria-hidden="true" className="mt-1 size-6 shrink-0 text-gold" />
          <div>
            <h3 className="text-lg font-bold text-navy">{title}</h3>
            <p className="mt-1.5 leading-7 text-slate">{description}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

import { useFormatter, useTranslations } from "next-intl";
import type { NavLabelKey } from "@/config/navigation";
import { cn } from "@/lib/cn";

export type NavCounts = Partial<Record<NavLabelKey, number>>;

/** The small number beside a menu item. Nothing is shown for zero. */
export function NavCount({ count = 0, className }: { count?: number; className?: string }) {
  const t = useTranslations("Common");
  const format = useFormatter();
  if (count === 0) return null;
  return (
    <span className={cn("grid min-w-5 place-items-center rounded-full bg-primary px-1.5 text-[0.75rem] leading-5 font-semibold text-on-dark tabular-nums", className)}>
      <span aria-hidden="true">{format.number(count)}</span>
      <span className="sr-only">{t("newCount", { count })}</span>
    </span>
  );
}

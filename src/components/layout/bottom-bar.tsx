import { useTranslations } from "next-intl";
import type { NavItem } from "@/config/navigation";
import { Fragment, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { NavCount, type NavCounts } from "./nav-count";
import { NavLink } from "./nav-link";

const itemStyles =
  "flex min-h-bottom-nav flex-col items-center justify-center gap-1 px-1 text-center text-caption font-medium [&_svg]:size-5.5";

export type BottomBarProps = {
  items: readonly NavItem[];
  label: string;
  /** One main button, placed in the middle. */
  action?: ReactNode;
  /** How many new things wait behind an item. */
  counts?: NavCounts;
};

/** The most used areas within thumb reach on small screens. The menu has the rest. */
export function BottomBar({ items, label, action, counts }: BottomBarProps) {
  const t = useTranslations();
  const middle = Math.floor(items.length / 2);
  return (
    <nav aria-label={label} className="fixed inset-x-0 bottom-0 z-20 border-t bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden">
      <ul className="mx-auto grid max-w-content auto-cols-fr grid-flow-col">
        {items.map(({ key, shortKey, href, icon: Icon, status, exact, except }, index) => (
          <Fragment key={key}>
            {action && index === middle && <li className="grid place-items-center">{action}</li>}
            <li className="min-w-0">
              {status === "available" ? (
                <NavLink href={href} exact={exact} except={except} className={cn(itemStyles, "relative text-ink focus-visible:-outline-offset-2 aria-[current=page]:text-primary")}>
                  {Icon && <Icon aria-hidden="true" />}
                  {t(`Navigation.items.${shortKey ?? key}`)}
                  <NavCount count={counts?.[key]} className="absolute start-1/2 top-1.5 ms-2" />
                </NavLink>
              ) : (
                <span className={cn(itemStyles, "text-ink-muted")}>
                  {Icon && <Icon aria-hidden="true" className="opacity-60" />}
                  <span className="max-w-full truncate">{t(`Navigation.items.${shortKey ?? key}`)}</span>
                  <span className="sr-only">{t("Common.soon")}</span>
                </span>
              )}
            </li>
          </Fragment>
        ))}
      </ul>
    </nav>
  );
}

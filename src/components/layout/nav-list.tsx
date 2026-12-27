import { useTranslations } from "next-intl";
import type { NavItem } from "@/config/navigation";
import { cn } from "@/lib/cn";
import { NavCount, type NavCounts } from "./nav-count";
import { NavLink } from "./nav-link";

export type NavTone = "light" | "dark";

const itemStyles = "flex min-h-11 items-center gap-3 rounded-md px-3 text-body-sm font-medium [&_svg]:size-5 [&_svg]:shrink-0";

const tones: Record<NavTone, { link: string; planned: string; badge: string }> = {
  light: {
    link: "text-ink transition-colors hover:bg-surface-muted aria-[current=page]:bg-sage-soft aria-[current=page]:text-forest",
    planned: "text-ink-muted",
    badge: "text-ink-muted",
  },
  dark: {
    link: "text-on-dark transition-colors hover:bg-green aria-[current=page]:bg-green",
    planned: "text-on-dark-muted",
    badge: "text-on-dark-muted",
  },
};

export type NavListProps = {
  items: readonly NavItem[];
  label: string;
  tone?: NavTone;
  /** "lg" for the website menu, where the links are the whole screen. */
  size?: "md" | "lg";
  /** How many new things wait behind an item. */
  counts?: NavCounts;
  className?: string;
};

/** Vertical navigation for sidebars and menus. Planned items are text, not links. */
export function NavList({ items, label, tone = "light", size = "md", counts, className }: NavListProps) {
  const t = useTranslations();
  const styles = tones[tone];
  return (
    <nav aria-label={label} className={className}>
      <ul className="grid gap-1">
        {items.map(({ key, href, icon: Icon, status, exact, except }) => (
          <li key={key}>
            {status === "available" ? (
              <NavLink href={href} exact={exact} except={except} className={cn(itemStyles, size === "lg" && "min-h-14 text-heading-3", styles.link)}>
                {Icon && <Icon aria-hidden="true" />}
                {t(`Navigation.items.${key}`)}
                <NavCount count={counts?.[key]} className="ms-auto" />
              </NavLink>
            ) : (
              <span className={cn(itemStyles, styles.planned)}>
                {Icon && <Icon aria-hidden="true" />}
                <span className="min-w-0">{t(`Navigation.items.${key}`)}</span>
                <span className={cn("ms-auto text-caption font-normal", styles.badge)}>{t("Common.soon")}</span>
              </span>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}

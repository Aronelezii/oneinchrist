import type { NavItem, Permission } from "@/config/navigation";

/** Keeps the items a person may see. This hides links; it does not protect pages. */
export function visibleItems(items: readonly NavItem[], permissions: readonly Permission[] = []) {
  return items.filter((item) => !item.requires || permissions.includes(item.requires));
}

/** A section is current on its own page and on the pages below it, unless another item claims them. */
export function isCurrentPath(pathname: string, href: string, exact = false, except: readonly string[] = []): boolean {
  if (pathname === href) return true;
  return !exact && href !== "/" && pathname.startsWith(`${href}/`) && !except.some((other) => isCurrentPath(pathname, other));
}

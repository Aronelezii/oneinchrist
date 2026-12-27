"use client";

import { Suspense, type ComponentProps } from "react";
import { Link, usePathname } from "@/i18n/navigation";
import { isCurrentPath } from "@/lib/navigation";

export type NavLinkProps = ComponentProps<typeof Link> & {
  href: string;
  /** Current on this address only, not on pages below it. */
  exact?: boolean;
};

function CurrentAwareLink({ exact, ...props }: NavLinkProps) {
  const current = isCurrentPath(usePathname(), props.href, exact);
  return <Link aria-current={current ? "page" : undefined} {...props} />;
}

/**
 * Link that marks the page you are on with aria-current; style it with
 * `aria-[current=page]:`. Reading the address waits behind Suspense so layouts
 * above dynamic routes can still be prerendered.
 */
export function NavLink({ exact, ...props }: NavLinkProps) {
  return (
    <Suspense fallback={<Link {...props} />}>
      <CurrentAwareLink exact={exact} {...props} />
    </Suspense>
  );
}

"use client";

import { Suspense, type ComponentProps } from "react";
import { Link, usePathname } from "@/i18n/navigation";

type NavLinkProps = ComponentProps<typeof Link> & { href: string };

function PlainLink({ current, ...props }: NavLinkProps & { current?: boolean }) {
  return <Link aria-current={current ? "page" : undefined} data-current={current || undefined} {...props} />;
}

function ActiveLink(props: NavLinkProps) {
  const pathname = usePathname();
  return <PlainLink {...props} current={!props.href.includes("#") && pathname === props.href} />;
}

/**
 * Link that marks itself as the current page (aria-current). The pathname
 * read sits behind Suspense so routes with request-time params (such as
 * member profiles) still prerender their header.
 */
export function NavLink(props: NavLinkProps) {
  return (
    <Suspense fallback={<PlainLink {...props} />}>
      <ActiveLink {...props} />
    </Suspense>
  );
}

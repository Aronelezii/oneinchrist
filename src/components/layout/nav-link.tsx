"use client";

import type { ComponentProps } from "react";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

type NavLinkProps = ComponentProps<typeof Link> & { href: string };

/** Link that marks itself as the current page (aria-current). */
export function NavLink({ href, className, ...props }: NavLinkProps) {
  const pathname = usePathname();
  const isCurrent = !href.includes("#") && pathname === href;

  return (
    <Link
      href={href}
      aria-current={isCurrent ? "page" : undefined}
      data-current={isCurrent || undefined}
      className={cn(className)}
      {...props}
    />
  );
}

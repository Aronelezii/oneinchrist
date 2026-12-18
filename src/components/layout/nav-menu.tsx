"use client";

import { ChevronDown } from "lucide-react";
import { Suspense } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

type NavMenuProps = {
  label: string;
  items: { href: string; title: string; description: string }[];
  triggerClassName?: string;
};

/** The pathname read is suspended so dynamic routes keep a static header. */
export function NavMenu(props: NavMenuProps) {
  return (
    <Suspense fallback={<NavMenuView {...props} pathname={null} />}>
      <NavMenuWithPath {...props} />
    </Suspense>
  );
}

function NavMenuWithPath(props: NavMenuProps) {
  return <NavMenuView {...props} pathname={usePathname()} />;
}

function NavMenuView({ label, items, triggerClassName, pathname }: NavMenuProps & { pathname: string | null }) {
  const isActive = items.some((item) => pathname === item.href || pathname?.startsWith(`${item.href}/`));
  return (
    <DropdownMenu>
      <DropdownMenuTrigger data-current={isActive || undefined} className={cn("group/trigger", triggerClassName)}>
        {label}
        <ChevronDown
          aria-hidden="true"
          className="size-3.5 opacity-60 transition-transform group-data-[popup-open]/trigger:rotate-180"
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="center"
        sideOffset={10}
        className="w-72 rounded-2xl border border-line p-2 shadow-lift ring-0"
      >
        {items.map((item) => (
          <DropdownMenuItem
            key={item.href}
            className="rounded-xl px-3 py-2.5 focus:bg-canvas"
            render={<Link href={item.href} aria-current={pathname === item.href ? "page" : undefined} />}
          >
            <span className="flex flex-col gap-0.5">
              <span className="font-heading text-sm font-semibold text-navy">{item.title}</span>
              <span className="text-xs text-slate">{item.description}</span>
            </span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

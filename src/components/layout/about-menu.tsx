"use client";

import { ChevronDown } from "lucide-react";
import { useTranslations } from "next-intl";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Link, usePathname } from "@/i18n/navigation";
import { aboutNav } from "@/lib/navigation-items";
import { cn } from "@/lib/utils";

export function AboutMenu({ triggerClassName }: { triggerClassName?: string }) {
  const t = useTranslations("Navigation.aboutMenu");
  const pathname = usePathname();
  const isActive = aboutNav.some((item) => item.href === pathname);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        data-current={isActive || undefined}
        className={cn("group/trigger", triggerClassName)}
      >
        {t("trigger")}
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
        {aboutNav.map((item) => (
          <DropdownMenuItem
            key={item.key}
            className="rounded-xl px-3 py-2.5 focus:bg-canvas"
            render={
              <Link
                href={item.href}
                aria-current={pathname === item.href ? "page" : undefined}
              />
            }
          >
            <span className="flex flex-col gap-0.5">
              <span className="font-heading text-sm font-semibold text-navy">
                {t(item.key)}
              </span>
              <span className="text-xs text-slate">
                {t(`${item.key}Description`)}
              </span>
            </span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

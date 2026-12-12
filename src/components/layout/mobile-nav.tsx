"use client";

import { Menu } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Logo } from "@/components/brand/logo";
import { buttonVariants } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Link } from "@/i18n/navigation";
import { aboutNav, primaryNav } from "@/lib/navigation-items";
import { routes } from "@/lib/site";
import { cn } from "@/lib/utils";
import { NavLink } from "./nav-link";

export function MobileNav() {
  const t = useTranslations("Navigation");
  const tCommon = useTranslations("Common");
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  const linkClass =
    "flex min-h-12 items-center rounded-xl px-3 font-heading text-lg font-semibold text-navy transition-colors hover:bg-canvas data-[current]:bg-canvas data-[current]:text-blue";

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        aria-label={t("openMenu")}
        className="inline-flex size-11 items-center justify-center rounded-full text-navy transition-colors hover:bg-navy/5 lg:hidden"
      >
        <Menu aria-hidden="true" className="size-6" />
      </SheetTrigger>
      <SheetContent
        side="right"
        closeLabel={t("closeMenu")}
        className="w-full gap-0 overflow-y-auto bg-white p-0 sm:max-w-sm"
      >
        <div className="flex h-18 items-center border-b border-line px-5">
          <Logo label={t("homeLink")} onClick={close} />
        </div>
        <SheetTitle className="sr-only">{t("menuTitle")}</SheetTitle>
        <SheetDescription className="sr-only">{tCommon("tagline")}</SheetDescription>

        <nav aria-label={t("mainLabel")} className="flex flex-col gap-1 p-4">
          {primaryNav.map((item) => (
            <NavLink key={item.key} href={item.href} onClick={close} className={linkClass}>
              {t(item.key)}
            </NavLink>
          ))}
          <p className="mt-5 mb-1 px-3 text-eyebrow text-slate">{t("about")}</p>
          {aboutNav.map((item) => (
            <NavLink
              key={item.key}
              href={item.href}
              onClick={close}
              className={cn(linkClass, "min-h-11 text-base font-medium")}
            >
              {t(`aboutMenu.${item.key}`)}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto flex flex-col gap-3 border-t border-line p-5">
          <Link
            href={routes.join}
            onClick={close}
            className={cn(buttonVariants({ variant: "default", size: "lg" }), "w-full")}
          >
            {t("join")}
          </Link>
          <Link
            href={`${routes.join}#sign-in`}
            onClick={close}
            className={cn(buttonVariants({ variant: "outline", size: "lg" }), "w-full")}
          >
            {t("signIn")}
          </Link>
        </div>
      </SheetContent>
    </Sheet>
  );
}

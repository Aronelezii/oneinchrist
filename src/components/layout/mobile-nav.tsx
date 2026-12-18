"use client";

import { Bell, LayoutDashboard, LogOut, Menu, Settings, UserRound } from "lucide-react";
import { useTranslations } from "next-intl";
import { Fragment, useState } from "react";
import { UserAvatar } from "@/components/account/user-avatar";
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
import { aboutNav, growNav, primaryNav } from "@/lib/navigation-items";
import { signOutAction } from "@/lib/auth/actions";
import { accountRoutes, authRoutes, routes, socialRoutes } from "@/lib/site";
import type { HeaderAccount } from "./account-menu";
import { cn } from "@/lib/utils";
import { NavLink } from "./nav-link";

/** `account`: the signed-in member, null when signed out, undefined while loading. */
export function MobileNav({ account }: { account?: HeaderAccount | null }) {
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
        className="inline-flex size-11 items-center justify-center rounded-full text-navy transition-colors hover:bg-navy/5 xl:hidden"
      >
        <Menu aria-hidden="true" className="size-6" />
      </SheetTrigger>
      <SheetContent
        side="right"
        closeLabel={t("closeMenu")}
        className="w-full gap-0 overflow-y-auto bg-white p-0 sm:max-w-sm"
      >
        <div className="flex h-18 shrink-0 items-center border-b border-line px-5">
          <Logo label={t("homeLink")} onClick={close} />
        </div>
        <SheetTitle className="sr-only">{t("menuTitle")}</SheetTitle>
        <SheetDescription className="sr-only">{tCommon("tagline")}</SheetDescription>

        <nav aria-label={t("mainLabel")} className="flex flex-col gap-1 p-4">
          {primaryNav.map((item) => (
            <Fragment key={item.key}>
              <NavLink href={item.href} onClick={close} className={linkClass}>
                {t(item.key)}
              </NavLink>
              {item.key === "grow" &&
                growNav.slice(1).map((page) => (
                  <NavLink
                    key={page.key}
                    href={page.href}
                    onClick={close}
                    className={cn(linkClass, "ml-3 min-h-11 text-base font-medium")}
                  >
                    {t(`growMenu.${page.key}`)}
                  </NavLink>
                ))}
            </Fragment>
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

        <div className="mt-auto border-t border-line p-5">
          {account ? (
            <div>
              <div className="flex items-center gap-3">
                <UserAvatar url={account.avatarUrl} name={account.name} size={44} />
                <div className="min-w-0">
                  <p className="truncate font-heading font-bold text-navy">{account.name}</p>
                  {account.username && <p className="truncate text-sm text-slate">@{account.username}</p>}
                </div>
              </div>
              <nav aria-label={t("accountSection")} className="mt-4 grid gap-1">
                {[
                  { href: accountRoutes.dashboard, label: t("accountMenu.dashboard"), icon: LayoutDashboard },
                  { href: accountRoutes.profile, label: t("accountMenu.profile"), icon: UserRound },
                  { href: socialRoutes.notifications, label: t("accountMenu.notifications"), icon: Bell },
                  { href: accountRoutes.settings, label: t("accountMenu.settings"), icon: Settings },
                ].map(({ href, label, icon: Icon }) => (
                  <NavLink key={href} href={href} onClick={close} className={cn(linkClass, "min-h-11 gap-3 text-base font-medium")}>
                    <Icon aria-hidden="true" className="size-4.5 text-slate" />
                    {label}
                  </NavLink>
                ))}
              </nav>
              <form action={signOutAction} className="mt-3">
                <button type="submit" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "w-full")}>
                  <LogOut aria-hidden="true" />
                  {t("accountMenu.logout")}
                </button>
              </form>
            </div>
          ) : (
            <div className="grid gap-2.5">
              <Link href={routes.discoverJesus} onClick={close} className={cn(buttonVariants({ size: "lg" }), "w-full")}>
                {t("cta")}
              </Link>
              {account === null && (
                <div className="grid grid-cols-2 gap-2.5">
                  <Link href={authRoutes.login} onClick={close} className={cn(buttonVariants({ variant: "outline", size: "lg" }), "w-full")}>
                    {t("login")}
                  </Link>
                  <Link href={authRoutes.register} onClick={close} className={cn(buttonVariants({ variant: "outline", size: "lg" }), "w-full")}>
                    {t("register")}
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}

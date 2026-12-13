"use client";

import { Bell, ChevronDown, LayoutDashboard, LogOut, Settings, UserRound } from "lucide-react";
import { useTranslations } from "next-intl";
import { UserAvatar } from "@/components/account/user-avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Link } from "@/i18n/navigation";
import { signOutAction } from "@/lib/auth/actions";
import { accountRoutes, socialRoutes } from "@/lib/site";

export type HeaderAccount = {
  name: string;
  username: string | null;
  avatarUrl: string | null;
};

const SIGN_OUT_FORM_ID = "header-sign-out";

export function AccountMenu({ account }: { account: HeaderAccount }) {
  const t = useTranslations("Navigation.accountMenu");
  const items = [
    { href: accountRoutes.dashboard, label: t("dashboard"), icon: LayoutDashboard },
    { href: accountRoutes.profile, label: t("profile"), icon: UserRound },
    { href: socialRoutes.notifications, label: t("notifications"), icon: Bell },
    { href: accountRoutes.settings, label: t("settings"), icon: Settings },
  ];

  return (
    <>
      <form id={SIGN_OUT_FORM_ID} action={signOutAction} className="hidden" />
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label={t("label")}
          className="group/trigger flex h-10 items-center gap-1.5 rounded-full p-0.5 pr-2 transition-colors hover:bg-navy/5 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          <UserAvatar url={account.avatarUrl} name={account.name} size={36} />
          <ChevronDown
            aria-hidden="true"
            className="size-3.5 text-navy/60 transition-transform group-data-[popup-open]/trigger:rotate-180"
          />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" sideOffset={10} className="w-64 rounded-2xl border border-line p-2 shadow-lift ring-0">
          <div className="flex items-center gap-3 px-3 py-2.5">
            <UserAvatar url={account.avatarUrl} name={account.name} size={40} />
            <div className="min-w-0">
              <p className="truncate font-heading text-sm font-bold text-navy">{account.name}</p>
              {account.username && <p className="truncate text-xs text-slate">@{account.username}</p>}
            </div>
          </div>
          <DropdownMenuSeparator className="my-1.5 bg-line" />
          {items.map(({ href, label, icon: Icon }) => (
            <DropdownMenuItem key={href} className="rounded-xl px-3 py-2.5 focus:bg-canvas" render={<Link href={href} />}>
              <Icon aria-hidden="true" className="size-4 text-slate" />
              <span className="font-heading text-sm font-semibold text-navy">{label}</span>
            </DropdownMenuItem>
          ))}
          <DropdownMenuSeparator className="my-1.5 bg-line" />
          <DropdownMenuItem
            className="rounded-xl px-3 py-2.5 focus:bg-canvas"
            render={<button type="submit" form={SIGN_OUT_FORM_ID} className="w-full" />}
          >
            <LogOut aria-hidden="true" className="size-4 text-slate" />
            <span className="font-heading text-sm font-semibold text-navy">{t("logout")}</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}

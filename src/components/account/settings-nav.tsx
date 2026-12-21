"use client";

import { useTranslations } from "next-intl";
import { LogoutButton } from "@/components/auth/logout-button";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { settingsSections } from "./settings-sections";

export function SettingsNav() {
  const t = useTranslations("Account.settings");
  const pathname = usePathname();

  return (
    <nav aria-label={t("navLabel")} className="-mx-5 overflow-x-auto px-5 sm:mx-0 sm:px-0">
      <ul className="flex gap-1.5 lg:flex-col">
        {settingsSections.map(({ key, href, icon: Icon }) => {
          const current = pathname === href;
          return (
            <li key={key} className="shrink-0">
              <Link
                href={href}
                aria-current={current ? "page" : undefined}
                className={cn(
                  "flex h-11 items-center gap-3 rounded-xl px-3.5 font-heading text-sm font-semibold whitespace-nowrap transition-colors",
                  current
                    ? "bg-navy text-white"
                    : "text-ink/75 hover:bg-white hover:text-navy",
                )}
              >
                <Icon aria-hidden="true" className="size-4.5" />
                {t(`nav.${key}`)}
              </Link>
            </li>
          );
        })}
      </ul>
      <LogoutButton
        formClassName="mt-4 hidden border-t border-line pt-4 lg:block"
        className="h-11 w-full rounded-xl px-3.5 text-ink/75 hover:bg-white hover:text-navy"
      />
    </nav>
  );
}

"use client";

import { Check, Globe } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Suspense } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { getLocaleDefinition, localeDefinitions } from "@/i18n/config";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

/**
 * Language selector. Enabled locales are links to the same page in that
 * language; planned locales are listed as disabled "coming soon" items.
 */
type LanguageSwitcherProps = { className?: string };

export function LanguageSwitcher(props: LanguageSwitcherProps) {
  return (
    <Suspense fallback={<LanguageSwitcherView {...props} pathname="/" />}>
      <LanguageSwitcherWithPath {...props} />
    </Suspense>
  );
}

function LanguageSwitcherWithPath(props: LanguageSwitcherProps) {
  return <LanguageSwitcherView {...props} pathname={usePathname()} />;
}

function LanguageSwitcherView({ className, pathname }: LanguageSwitcherProps & { pathname: string }) {
  const t = useTranslations("LanguageSwitcher");
  const locale = useLocale();
  const current = getLocaleDefinition(locale);
  const enabled = localeDefinitions.filter((l) => l.enabled);
  const planned = localeDefinitions.filter((l) => !l.enabled);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={t("change", { language: current?.nativeName ?? locale })}
        className={cn(
          "inline-flex h-10 items-center gap-1.5 rounded-full px-3 font-heading text-sm font-semibold text-navy transition-colors hover:bg-navy/5 focus-visible:outline-2 focus-visible:outline-blue",
          className,
        )}
      >
        <Globe aria-hidden="true" className="size-4" />
        <span className="uppercase">{locale}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        sideOffset={10}
        className="w-64 rounded-2xl border border-line p-2 shadow-lift ring-0"
      >
        <DropdownMenuGroup>
          <DropdownMenuLabel className="px-3 pt-2 text-eyebrow text-slate">
            {t("available")}
          </DropdownMenuLabel>
          {enabled.map((l) => (
            <DropdownMenuItem
              key={l.code}
              className="justify-between rounded-xl px-3 py-2 focus:bg-canvas"
              render={
                <Link
                  href={pathname}
                  locale={l.code}
                  lang={l.code}
                  aria-current={l.code === locale ? "true" : undefined}
                />
              }
            >
              <span className="font-medium text-navy">{l.nativeName}</span>
              {l.code === locale && (
                <Check aria-hidden="true" className="size-4 text-success" />
              )}
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
        <DropdownMenuSeparator className="my-2 bg-line" />
        <DropdownMenuGroup>
          <DropdownMenuLabel className="px-3 text-eyebrow text-slate">
            {t("planned")}
          </DropdownMenuLabel>
          {planned.map((l) => (
            <DropdownMenuItem
              key={l.code}
              disabled
              lang={l.code}
              className="justify-between rounded-xl px-3 py-2"
            >
              <span>{l.nativeName}</span>
              <span className="text-xs text-slate uppercase">{l.code}</span>
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
        <p className="px-3 pt-2 pb-1 text-xs leading-5 text-slate">{t("note")}</p>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

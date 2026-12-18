import { useTranslations } from "next-intl";
import { Suspense } from "react";
import { Logo } from "@/components/brand/logo";
import { aboutNav, growNav, primaryNav } from "@/lib/navigation-items";
import { HeaderAccountActions, HeaderActions } from "./header-account";
import { LanguageSwitcher } from "./language-switcher";
import { NavLink } from "./nav-link";
import { NavMenu } from "./nav-menu";

const desktopLinkClass =
  "relative inline-flex h-10 items-center gap-1 rounded-full px-3 font-heading text-[0.9rem] font-semibold text-ink/75 transition-colors hover:text-navy hover:bg-navy/5 data-[current]:text-navy data-[current]:after:absolute data-[current]:after:inset-x-3 data-[current]:after:-bottom-0.5 data-[current]:after:h-0.5 data-[current]:after:rounded-full data-[current]:after:bg-gold";

export function SiteHeader() {
  const t = useTranslations("Navigation");

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-white/85 backdrop-blur-xl supports-[backdrop-filter]:bg-white/75">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
        <Logo label={t("homeLink")} />

        <nav aria-label={t("mainLabel")} className="hidden xl:block">
          <ul className="flex items-center gap-0.5">
            {primaryNav.map((item) => (
              <li key={item.key}>
                {item.key === "grow" ? (
                  <NavMenu
                    label={t("grow")}
                    items={growNav.map(({ key, href }) => ({
                      href,
                      title: t(`growMenu.${key}`),
                      description: t(`growMenu.${key}Description`),
                    }))}
                    triggerClassName={desktopLinkClass}
                  />
                ) : (
                  <NavLink href={item.href} className={desktopLinkClass}>
                    {t(item.key)}
                  </NavLink>
                )}
              </li>
            ))}
            <li>
              <NavMenu
                label={t("aboutMenu.trigger")}
                items={aboutNav.map(({ key, href }) => ({
                  href,
                  title: t(`aboutMenu.${key}`),
                  description: t(`aboutMenu.${key}Description`),
                }))}
                triggerClassName={desktopLinkClass}
              />
            </li>
          </ul>
        </nav>

        <div className="flex items-center gap-1 sm:gap-2">
          <LanguageSwitcher />
          <Suspense fallback={<HeaderActions account={undefined} />}>
            <HeaderAccountActions />
          </Suspense>
        </div>
      </div>
    </header>
  );
}

import { useTranslations } from "next-intl";
import { Logo } from "@/components/brand/logo";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { primaryNav } from "@/lib/navigation-items";
import { routes } from "@/lib/site";
import { cn } from "@/lib/utils";
import { AboutMenu } from "./about-menu";
import { LanguageSwitcher } from "./language-switcher";
import { MobileNav } from "./mobile-nav";
import { NavLink } from "./nav-link";

const desktopLinkClass =
  "relative inline-flex h-10 items-center gap-1 rounded-full px-3.5 font-heading text-[0.9rem] font-semibold text-ink/75 transition-colors hover:text-navy hover:bg-navy/5 data-[current]:text-navy data-[current]:after:absolute data-[current]:after:inset-x-3.5 data-[current]:after:-bottom-0.5 data-[current]:after:h-0.5 data-[current]:after:rounded-full data-[current]:after:bg-gold";

export function SiteHeader() {
  const t = useTranslations("Navigation");

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-white/85 backdrop-blur-xl supports-[backdrop-filter]:bg-white/75">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
        <Logo label={t("homeLink")} />

        <nav aria-label={t("mainLabel")} className="hidden lg:block">
          <ul className="flex items-center gap-0.5">
            {primaryNav.map((item) => (
              <li key={item.key}>
                <NavLink href={item.href} className={desktopLinkClass}>
                  {t(item.key)}
                </NavLink>
              </li>
            ))}
            <li>
              <AboutMenu triggerClassName={desktopLinkClass} />
            </li>
          </ul>
        </nav>

        <div className="flex items-center gap-1 sm:gap-2">
          <LanguageSwitcher />
          <Link
            href={`${routes.join}#sign-in`}
            className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "hidden sm:inline-flex")}
          >
            {t("signIn")}
          </Link>
          <Link
            href={routes.join}
            className={cn(buttonVariants({ size: "sm" }), "hidden sm:inline-flex")}
          >
            <span className="xl:hidden">{t("joinShort")}</span>
            <span className="hidden xl:inline">{t("join")}</span>
          </Link>
          <MobileNav />
        </div>
      </div>
    </header>
  );
}

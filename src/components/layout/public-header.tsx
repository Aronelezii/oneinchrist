import { useTranslations } from "next-intl";
import { Logo } from "@/components/brand/logo";
import { ButtonLink } from "@/components/shared/button-link";
import { Container } from "@/components/shared/container";
import { publicNavigation } from "@/config/navigation";
import { routes } from "@/config/routes";
import { visibleItems } from "@/lib/navigation";
import { MenuDrawer } from "./menu-drawer";
import { NavLink } from "./nav-link";
import { NavList } from "./nav-list";

export function PublicHeader() {
  const t = useTranslations();
  const items = visibleItems(publicNavigation);

  return (
    <header className="sticky top-0 z-40 border-b bg-canvas">
      <Container className="flex min-h-header items-center gap-2">
        <Logo className="me-auto" />
        <nav aria-label={t("Navigation.publicLabel")} className="hidden lg:block">
          <ul className="flex items-center">
            {items.map(({ key, href }) => (
              <li key={key}>
                <NavLink
                  href={href}
                  className="group inline-flex min-h-11 items-center px-3.5 text-body-sm font-medium text-ink transition-colors hover:text-primary aria-[current=page]:text-primary"
                >
                  <span className="border-b-2 border-transparent py-1 transition-colors group-aria-[current=page]:border-primary">
                    {t(`Navigation.items.${key}`)}
                  </span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ms-3 hidden items-center gap-1 border-s ps-4 lg:flex">
          <ButtonLink href={routes.auth.welcome} variant="ghost">
            {t("Navigation.signIn")}
          </ButtonLink>
          <ButtonLink href={routes.auth.welcome}>{t("Navigation.join")}</ButtonLink>
        </div>
        <MenuDrawer
          openLabel={t("Navigation.openMenu")}
          closeLabel={t("Common.close")}
          title={t("Navigation.menuTitle")}
          className="-me-2 lg:hidden"
        >
          <NavList items={items} label={t("Navigation.publicLabel")} size="lg" />
          <div className="mt-auto grid gap-2.5 px-3">
            <ButtonLink href={routes.auth.welcome} size="lg">
              {t("Navigation.join")}
            </ButtonLink>
            <ButtonLink href={routes.auth.welcome} size="lg" variant="outline">
              {t("Navigation.signIn")}
            </ButtonLink>
          </div>
        </MenuDrawer>
      </Container>
    </header>
  );
}

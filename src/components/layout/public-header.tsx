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
      <Container className="flex min-h-header items-center gap-4">
        <Logo className="me-auto" />
        <nav aria-label={t("Navigation.publicLabel")} className="hidden md:block">
          <ul className="flex items-center gap-1">
            {items.map(({ key, href }) => (
              <li key={key}>
                <NavLink
                  href={href}
                  className="inline-flex min-h-11 items-center rounded-md px-3 text-body-sm font-medium transition-colors hover:text-primary aria-[current=page]:text-primary"
                >
                  {t(`Navigation.items.${key}`)}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <ButtonLink href={routes.platform.home} size="sm" className="hidden md:inline-flex">
          {t("Navigation.openPlatform")}
        </ButtonLink>
        <MenuDrawer
          openLabel={t("Navigation.openMenu")}
          closeLabel={t("Common.close")}
          title={t("Navigation.menuTitle")}
          className="-me-2 md:hidden"
        >
          <NavList items={items} label={t("Navigation.publicLabel")} />
          <ButtonLink href={routes.platform.home} className="mx-3">
            {t("Navigation.openPlatform")}
          </ButtonLink>
        </MenuDrawer>
      </Container>
    </header>
  );
}

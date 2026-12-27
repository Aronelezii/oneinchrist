import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { Logo } from "@/components/brand/logo";
import { Container } from "@/components/shared/container";
import { Badge } from "@/components/ui/badge";
import type { NavItem } from "@/config/navigation";
import { routes } from "@/config/routes";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/cn";
import { BottomBar } from "./bottom-bar";
import { MenuDrawer } from "./menu-drawer";
import { NavList, type NavTone } from "./nav-list";

export type AppShellProps = {
  items: readonly NavItem[];
  /** Name of the area: labels the navigation and shows in the top bar. */
  areaLabel: string;
  tone?: NavTone;
  /** Word beside the area name. "Preview" unless set. */
  badge?: string;
  /** Replaces the link to the website at the end of the top bar. */
  headerEnd?: ReactNode;
  /** Shown under the sidebar navigation and in the menu. */
  sidebarEnd?: ReactNode;
  /** Main button in the bottom bar. */
  bottomAction?: ReactNode;
  /** Third column, on wide screens only. Nothing essential goes here. */
  aside?: ReactNode;
  children: ReactNode;
};

/** Sidebar, top bar and content area, shared by the platform and administration. */
export function AppShell({ items, areaLabel, tone = "light", badge, headerEnd, sidebarEnd, bottomAction, aside, children }: AppShellProps) {
  const t = useTranslations();
  const dark = tone === "dark";
  const bottomItems = items.filter((item) => item.inBottomBar);

  return (
    <div className="lg:ps-sidebar">
      <aside
        className={cn(
          "fixed inset-y-0 start-0 z-30 hidden w-sidebar flex-col overflow-y-auto px-3 pb-6 lg:flex",
          dark ? "on-dark bg-forest text-on-dark" : "border-e bg-surface",
        )}
      >
        <div className="flex min-h-header items-center px-3">
          <Logo tone={dark ? "on-dark" : "default"} />
        </div>
        <NavList items={items} label={areaLabel} tone={tone} className="mt-3" />
        {sidebarEnd && <div className="mt-6 px-3">{sidebarEnd}</div>}
      </aside>

      <header className="sticky top-0 z-20 border-b bg-canvas">
        <Container className="flex min-h-header items-center gap-2 sm:gap-3">
          <MenuDrawer
            openLabel={t("Navigation.openMenu")}
            closeLabel={t("Common.close")}
            title={areaLabel}
            tone={tone}
            className="-ms-2 lg:hidden"
          >
            <NavList items={items} label={areaLabel} tone={tone} />
            {sidebarEnd && <div className="px-3">{sidebarEnd}</div>}
          </MenuDrawer>
          <span className="text-body-sm font-medium">{areaLabel}</span>
          <Badge tone="brand">{badge ?? t("Common.preview")}</Badge>
          <div className="ms-auto flex min-w-0 items-center gap-1">
            {headerEnd ?? (
              <Link
                href={routes.public.home}
                className="inline-flex min-h-11 items-center text-end text-body-sm font-medium text-primary underline-offset-4 hover:underline"
              >
                {t("Navigation.visitWebsite")}
              </Link>
            )}
          </div>
        </Container>
      </header>

      <main id="main-content" tabIndex={-1} className={cn("outline-none", bottomItems.length > 0 && "pb-bottom-nav lg:pb-0")}>
        <Container className={cn("py-8 sm:py-10", aside && "grid justify-center gap-10 grid-cols-[minmax(0,44rem)] xl:grid-cols-[minmax(0,44rem)_19rem]")}>
          {aside ? (
            <>
              <div className="min-w-0">{children}</div>
              <div className="hidden xl:block">{aside}</div>
            </>
          ) : (
            children
          )}
        </Container>
      </main>

      {bottomItems.length > 0 && <BottomBar items={bottomItems} label={t("Navigation.bottomBarLabel")} action={bottomAction} />}
    </div>
  );
}

"use client";

import { useTranslations } from "next-intl";
import { MenuDrawer } from "@/components/layout/menu-drawer";
import { NavList } from "@/components/layout/nav-list";
import { useNavCounts } from "../hooks/use-nav-counts";
import { communicationNavigation } from "../navigation";

/** Every page of the area, on screens without the rail. */
export function AreaMenu({ className }: { className?: string }) {
  const t = useTranslations();
  return (
    <MenuDrawer
      openLabel={t("Navigation.openMenu")}
      closeLabel={t("Common.close")}
      title={t("Navigation.messagesLabel")}
      className={`lg:hidden ${className ?? ""}`}
    >
      <NavList items={communicationNavigation} label={t("Navigation.messagesLabel")} counts={useNavCounts()} />
    </MenuDrawer>
  );
}

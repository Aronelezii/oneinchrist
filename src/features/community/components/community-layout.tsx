import { Info } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { communityNavigation } from "../navigation";
import { CommunityHeaderActions } from "./community-header-actions";
import { CommunityOverlays } from "./community-overlays";
import { CommunityRail } from "./community-rail";
import { CreateButton, CreateFab } from "./create-button";

/** Shell of every community page. The state comes from SocialProviders, one layout up. */
export function CommunityLayout({ children }: { children: ReactNode }) {
  const t = useTranslations();
  return (
    <>
      <AppShell
        items={communityNavigation}
        areaLabel={t("Navigation.communityLabel")}
        badge={t("CommunityApp.demo.badge")}
        headerEnd={<CommunityHeaderActions />}
        sidebarEnd={<CreateButton className="w-full" />}
        bottomAction={<CreateFab />}
        aside={<CommunityRail />}
      >
        <p className="mb-8 flex gap-2.5 text-caption text-ink-muted">
          <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          {t("CommunityApp.demo.notice")}
        </p>
        {children}
      </AppShell>
      <CommunityOverlays />
    </>
  );
}

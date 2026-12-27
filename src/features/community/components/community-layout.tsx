import { Info } from "lucide-react";
import { NextIntlClientProvider, useMessages, useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { ToastProvider } from "@/components/ui/toast";
import { CommunityProvider } from "../hooks/use-community";
import { communityNavigation } from "../navigation";
import { CommunityHeaderActions } from "./community-header-actions";
import { CommunityOverlays } from "./community-overlays";
import { CommunityRail } from "./community-rail";
import { CreateButton, CreateFab } from "./create-button";

/** Shell and shared state of every community page. State survives moving between them. */
export function CommunityLayout({ children }: { children: ReactNode }) {
  const t = useTranslations();
  const { Common, CommunityApp, Photos, Scripture } = useMessages();
  return (
    <NextIntlClientProvider messages={{ Common, CommunityApp, Photos, Scripture }}>
      <ToastProvider className="max-lg:bottom-[calc(var(--spacing-bottom-nav)+env(safe-area-inset-bottom)+1rem)]">
        <CommunityProvider>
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
        </CommunityProvider>
      </ToastProvider>
    </NextIntlClientProvider>
  );
}

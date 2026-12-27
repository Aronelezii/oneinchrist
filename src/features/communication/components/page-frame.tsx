"use client";

import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { Container } from "@/components/shared/container";
import { Badge } from "@/components/ui/badge";
import { AreaMenu } from "./area-menu";
import { CommunicationBottomBar } from "./communication-layout";

/** Frame of the pages that are read from top to bottom, unlike the inbox. */
export function PageFrame({ children }: { children: ReactNode }) {
  const t = useTranslations("Messaging");
  return (
    <>
      <header className="sticky top-0 z-20 border-b bg-canvas lg:hidden">
        <Container className="flex min-h-header items-center gap-2 sm:gap-3">
          <AreaMenu className="-ms-2" />
          <span className="text-body-sm font-medium">{t("area")}</span>
          <Badge tone="brand">{t("demo.badge")}</Badge>
        </Container>
      </header>
      <main id="main-content" tabIndex={-1} className="pb-bottom-nav outline-none lg:pb-0">
        <Container width="content" className="py-8 sm:py-10">
          {children}
          <p className="mt-12 border-t pt-5 text-caption text-ink-muted">{t("demo.notice")}</p>
        </Container>
      </main>
      <CommunicationBottomBar />
    </>
  );
}

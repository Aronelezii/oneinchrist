"use client";

import { Suspense, type ReactNode } from "react";
import { routes } from "@/config/routes";
import { usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/cn";
import { CommunicationBottomBar } from "./communication-layout";
import { ConversationList } from "./conversation-list";

/** On phones the list makes way for an open conversation. */
function ListPanel({ open }: { open: boolean }) {
  return (
    <div className={cn("flex w-full shrink-0 flex-col bg-surface max-lg:pb-[calc(var(--spacing-bottom-nav)+env(safe-area-inset-bottom))] md:max-lg:w-80 lg:w-inbox lg:border-e", open && "max-md:hidden", "md:max-lg:border-e")}>
      <ConversationList heading={open ? "h2" : "h1"} />
      <CommunicationBottomBar />
    </div>
  );
}

function CurrentListPanel() {
  return <ListPanel open={usePathname() !== routes.messages.inbox} />;
}

/** The inbox beside the open conversation. The list keeps its place while conversations change. */
export function InboxFrame({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-dvh overflow-hidden">
      <Suspense fallback={<div className="shrink-0 bg-surface max-md:hidden md:w-80 md:border-e lg:w-inbox" />}>
        <CurrentListPanel />
      </Suspense>
      {children}
    </div>
  );
}

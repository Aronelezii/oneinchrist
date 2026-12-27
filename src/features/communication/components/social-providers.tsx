import { NextIntlClientProvider, useMessages } from "next-intl";
import type { ReactNode } from "react";
import { ToastProvider } from "@/components/ui/toast";
import { CommunityProvider } from "@/features/community/hooks/use-community";
import { CommunicationProvider } from "../hooks/use-communication";
import { CommunicationOverlays } from "./communication-overlays";

/** State shared by the community, messages and connections. It survives moving between them. */
// Toasts stay clear of the bottom bar and of the message field.
export function SocialProviders({ children }: { children: ReactNode }) {
  const { Common, CommunityApp, Messaging, Navigation, Photos, Scripture } = useMessages();
  return (
    <NextIntlClientProvider messages={{ Common, CommunityApp, Messaging, Navigation, Photos, Scripture }}>
      <ToastProvider className="max-lg:bottom-[calc(var(--spacing-bottom-nav)+env(safe-area-inset-bottom)+1rem)] lg:bottom-24">
        <CommunityProvider>
          <CommunicationProvider>
            {children}
            <CommunicationOverlays />
          </CommunicationProvider>
        </CommunityProvider>
      </ToastProvider>
    </NextIntlClientProvider>
  );
}

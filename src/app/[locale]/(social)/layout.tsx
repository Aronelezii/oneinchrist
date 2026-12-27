import type { Metadata } from "next";
import { SocialProviders } from "@/features/communication/components/social-providers";

export const metadata: Metadata = { robots: { index: false } };

/** The community, messages and connections share one demonstration. */
export default function Layout({ children }: LayoutProps<"/[locale]">) {
  return <SocialProviders>{children}</SocialProviders>;
}

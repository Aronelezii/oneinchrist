import type { Metadata } from "next";
import { CommunityLayout } from "@/features/community/components/community-layout";

export const metadata: Metadata = { robots: { index: false } };

export default function Layout({ children }: LayoutProps<"/[locale]/community">) {
  return <CommunityLayout>{children}</CommunityLayout>;
}

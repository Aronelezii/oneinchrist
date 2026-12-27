import { CommunityLayout } from "@/features/community/components/community-layout";

export default function Layout({ children }: LayoutProps<"/[locale]/community">) {
  return <CommunityLayout>{children}</CommunityLayout>;
}

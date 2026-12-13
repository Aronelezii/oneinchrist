import { SocialShell } from "@/components/social/social-shell";

export default function CommunityLayout({ children }: LayoutProps<"/[locale]/community">) {
  return <SocialShell>{children}</SocialShell>;
}

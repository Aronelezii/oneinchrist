import { SocialShell } from "@/components/social/social-shell";

export default function MemberProfileLayout({ children }: LayoutProps<"/[locale]/profile/[username]">) {
  return <SocialShell>{children}</SocialShell>;
}

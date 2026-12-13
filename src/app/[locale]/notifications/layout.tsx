import { SocialShell } from "@/components/social/social-shell";

export default function NotificationsLayout({ children }: LayoutProps<"/[locale]/notifications">) {
  return <SocialShell>{children}</SocialShell>;
}

import { InboxFrame } from "@/features/communication/components/inbox-frame";

export default function Layout({ children }: LayoutProps<"/[locale]">) {
  return <InboxFrame>{children}</InboxFrame>;
}

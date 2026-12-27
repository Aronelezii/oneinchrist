import { CommunicationLayout } from "@/features/communication/components/communication-layout";

export default function Layout({ children }: LayoutProps<"/[locale]">) {
  return <CommunicationLayout>{children}</CommunicationLayout>;
}

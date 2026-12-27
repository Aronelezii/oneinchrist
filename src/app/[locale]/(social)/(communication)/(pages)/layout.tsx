import { PageFrame } from "@/features/communication/components/page-frame";

export default function Layout({ children }: LayoutProps<"/[locale]">) {
  return <PageFrame>{children}</PageFrame>;
}

import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ConnectionRequestsPage } from "@/features/communication/views/connection-requests-page";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Messaging.connections");
  return { title: t("title") };
}

export default function Page() {
  return <ConnectionRequestsPage />;
}

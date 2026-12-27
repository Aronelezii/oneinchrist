import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { NotificationsPage } from "@/features/communication/views/notifications-page";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Messaging.notifications");
  return { title: t("title") };
}

export default function Page() {
  return <NotificationsPage />;
}

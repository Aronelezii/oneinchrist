import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { NotificationsPage } from "@/features/community/views/notifications-page";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("CommunityApp");
  return { title: t("notifications.title") };
}

export default function Page() {
  return <NotificationsPage />;
}

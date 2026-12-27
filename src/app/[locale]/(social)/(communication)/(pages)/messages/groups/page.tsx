import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { GroupsPage } from "@/features/communication/views/groups-page";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Messaging.groups");
  return { title: t("title") };
}

export default function Page() {
  return <GroupsPage />;
}

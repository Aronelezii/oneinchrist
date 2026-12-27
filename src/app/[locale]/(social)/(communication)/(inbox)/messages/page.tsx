import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { InboxPage } from "@/features/communication/views/inbox-page";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Messaging.inbox");
  return { title: t("title") };
}

export default function Page() {
  return <InboxPage />;
}

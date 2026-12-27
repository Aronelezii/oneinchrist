import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PrayerRequestsPage } from "@/features/community/views/prayer-requests-page";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("CommunityApp");
  return { title: t("prayerPage.title") };
}

export default function Page() {
  return <PrayerRequestsPage />;
}

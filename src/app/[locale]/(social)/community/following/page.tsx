import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { FollowingPage } from "@/features/community/views/following-page";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("CommunityApp");
  return { title: t("followingPage.title") };
}

export default function Page() {
  return <FollowingPage />;
}

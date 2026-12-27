import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { SavedPostsPage } from "@/features/community/views/saved-posts-page";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("CommunityApp");
  return { title: t("saved.title") };
}

export default function Page() {
  return <SavedPostsPage />;
}

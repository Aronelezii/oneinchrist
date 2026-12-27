import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { CommunityHome } from "@/features/community/views/community-home";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("CommunityApp");
  return { title: t("metaTitle") };
}

export default function Page() {
  return <CommunityHome />;
}

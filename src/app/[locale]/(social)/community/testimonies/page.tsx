import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { TestimoniesPage } from "@/features/community/views/testimonies-page";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("CommunityApp");
  return { title: t("testimonies.title") };
}

export default function Page() {
  return <TestimoniesPage />;
}

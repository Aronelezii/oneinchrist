import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { FeedSkeleton } from "@/features/community/components/feed-skeleton";
import { SearchPage } from "@/features/communication/views/search-page";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Messaging.search");
  return { title: t("title") };
}

/** The view reads the address, which is only known in the browser. */
export default function Page() {
  return (
    <Suspense fallback={<FeedSkeleton />}>
      <SearchPage />
    </Suspense>
  );
}

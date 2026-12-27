import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { FeedSkeleton } from "@/features/community/components/feed-skeleton";
import { DiscoverPage } from "@/features/community/views/discover-page";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("CommunityApp");
  return { title: t("discover.title") };
}

/** The view reads the address, which is only known in the browser. */
export default function Page() {
  return (
    <Suspense fallback={<FeedSkeleton />}>
      <DiscoverPage />
    </Suspense>
  );
}

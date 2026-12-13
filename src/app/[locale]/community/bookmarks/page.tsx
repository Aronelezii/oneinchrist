import { Bookmark } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { EmptyState } from "@/components/social/empty-state";
import { FeedSection } from "@/components/social/feed-section";
import { FeedSkeleton } from "@/components/social/feed-skeleton";
import { SocialPageHeader } from "@/components/social/page-header";
import type { AppLocale } from "@/i18n/routing";
import { requireUser } from "@/lib/auth/session";
import { buildPrivatePageMetadata } from "@/lib/metadata";
import { getViewer } from "@/lib/social/viewer";
import { socialRoutes } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[locale]/community/bookmarks">): Promise<Metadata> {
  const { locale } = await params;
  return buildPrivatePageMetadata({ locale: locale as AppLocale, page: "bookmarks" });
}

/** Only ever the signed-in member's own bookmarks (enforced by RLS). */
async function Bookmarks() {
  await requireUser(socialRoutes.bookmarks);
  const [viewer, t] = await Promise.all([getViewer(), getTranslations("Social.bookmarks")]);
  return (
    <FeedSection
      request={{ feed: "bookmarks" }}
      viewer={viewer}
      empty={<EmptyState icon={Bookmark} title={t("emptyTitle")}>{t("emptyText")}</EmptyState>}
    />
  );
}

export default async function BookmarksPage() {
  const t = await getTranslations("Social.bookmarks");
  return (
    <>
      <SocialPageHeader title={t("title")} description={t("description")} />
      <Suspense fallback={<FeedSkeleton />}>
        <Bookmarks />
      </Suspense>
    </>
  );
}

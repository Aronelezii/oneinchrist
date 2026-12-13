import { Hash } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { EmptyState } from "@/components/social/empty-state";
import { FeedSection } from "@/components/social/feed-section";
import { FeedSkeleton } from "@/components/social/feed-skeleton";
import { SocialPageHeader } from "@/components/social/page-header";
import type { AppLocale } from "@/i18n/routing";
import { buildPrivatePageMetadata } from "@/lib/metadata";
import { normalizeHashtag } from "@/lib/social/validation";
import { getViewer } from "@/lib/social/viewer";

export async function generateMetadata({ params }: PageProps<"/[locale]/community/hashtag/[tag]">): Promise<Metadata> {
  const { locale } = await params;
  return buildPrivatePageMetadata({ locale: locale as AppLocale, page: "hashtag" });
}

async function HashtagFeed({ params }: { params: PageProps<"/[locale]/community/hashtag/[tag]">["params"] }) {
  const { tag: raw } = await params;
  const tag = normalizeHashtag(raw);
  const [viewer, t] = await Promise.all([getViewer(), getTranslations("Social.hashtag")]);
  if (!tag) {
    return <EmptyState icon={Hash} title={t("invalidTitle")}>{t("invalidText")}</EmptyState>;
  }
  return (
    <>
      <title>{t("documentTitle", { tag })}</title>
      <SocialPageHeader eyebrow={t("eyebrow")} title={`#${tag}`} description={t("description")} />
      <FeedSection
        request={{ feed: "hashtag", hashtag: tag }}
        viewer={viewer}
        empty={<EmptyState icon={Hash} title={t("emptyTitle")}>{t("emptyText")}</EmptyState>}
      />
    </>
  );
}

export default function HashtagPage({ params }: PageProps<"/[locale]/community/hashtag/[tag]">) {
  return (
    <Suspense fallback={<FeedSkeleton />}>
      <HashtagFeed params={params} />
    </Suspense>
  );
}

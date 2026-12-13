import { CloudOff, DatabaseZap } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { getFeedPage } from "@/lib/social/queries";
import type { FeedRequest, Viewer } from "@/lib/social/types";
import { EmptyState } from "./empty-state";
import { FeedList } from "./feed-list";

/** Loads the first page of a feed on the server, with error states. */
export async function FeedSection({
  request,
  viewer,
  empty,
  headingLevel,
}: {
  request: FeedRequest;
  viewer: Viewer;
  empty: React.ReactNode;
  headingLevel?: 2 | 3;
}) {
  const t = await getTranslations("Social.feed");
  const page = await getFeedPage(request);
  if (page.unavailable) {
    return (
      <EmptyState icon={DatabaseZap} title={t("unavailableTitle")}>
        {t("unavailableText")}
      </EmptyState>
    );
  }
  if (page.error) {
    return (
      <EmptyState icon={CloudOff} title={t("errorTitle")} tone="error">
        {t("errorText")}
      </EmptyState>
    );
  }
  return <FeedList initial={page} request={request} viewer={viewer} empty={empty} headingLevel={headingLevel} />;
}

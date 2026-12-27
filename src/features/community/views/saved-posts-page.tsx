"use client";

import { Bookmark } from "lucide-react";
import { useTranslations } from "next-intl";
import { ButtonLink } from "@/components/shared/button-link";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { routes } from "@/config/routes";
import { PostList } from "../components/post-list";
import { useCommunity } from "../hooks/use-community";

export function SavedPostsPage() {
  const t = useTranslations("CommunityApp.saved");
  const { posts, saved } = useCommunity();
  // Most recently saved first.
  const kept = [...saved].reverse().flatMap((id) => posts.find((post) => post.id === id) ?? []);
  return (
    <>
      <PageHeader title={t("title")} description={t("description")} className="mb-8" />
      <PostList
        posts={kept}
        empty={
          <EmptyState
            icon={Bookmark}
            title={t("emptyTitle")}
            description={t("emptyBody")}
            action={<ButtonLink href={routes.community.feed}>{t("emptyAction")}</ButtonLink>}
          />
        }
      />
    </>
  );
}

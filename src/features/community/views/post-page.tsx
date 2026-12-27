"use client";

import { MessageCircleOff } from "lucide-react";
import { useTranslations } from "next-intl";
import { ArrowLink } from "@/components/shared/arrow-link";
import { ButtonLink } from "@/components/shared/button-link";
import { EmptyState } from "@/components/shared/empty-state";
import { routes } from "@/config/routes";
import { PostCard } from "../components/post-card";
import { TestimonyArticle } from "../components/testimony-article";
import { useCommunity } from "../hooks/use-community";
import { isTestimony } from "../utils/posts";

/** One post of any kind. The id may belong to a post that exists in this tab only. */
export function PostPage({ id }: { id: string }) {
  const t = useTranslations("CommunityApp");
  const { posts, reactions, saved, praying } = useCommunity();
  const post = posts.find((item) => item.id === id);

  if (!post) {
    return (
      <EmptyState
        headingLevel="h1"
        icon={MessageCircleOff}
        title={t("post.missingTitle")}
        description={t("post.missingBody")}
        action={<ButtonLink href={routes.community.feed}>{t("post.missingAction")}</ButtonLink>}
      />
    );
  }

  const status = { reaction: reactions[id], saved: saved.includes(id), praying: praying.includes(id) };
  if (isTestimony(post)) return <TestimonyArticle post={post} {...status} />;
  return (
    <>
      <PostCard post={post} mode="full" {...status} />
      {post.kind === "prayer" && (
        <>
          <p className="mt-6 text-body-sm text-ink-muted">{t("prayerPage.care")}</p>
          <ArrowLink href={routes.community.prayer} className="mt-1 text-body-sm text-primary">
            {t("prayerPage.title")}
          </ArrowLink>
        </>
      )}
    </>
  );
}

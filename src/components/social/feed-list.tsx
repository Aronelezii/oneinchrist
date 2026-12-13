"use client";

import { useTranslations } from "next-intl";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { loadFeedAction } from "@/lib/social/actions";
import type { FeedPage, FeedRequest, PostView, Viewer } from "@/lib/social/types";
import { PostCard } from "./post-card";
import { FeedSkeleton } from "./feed-skeleton";

/**
 * A feed's posts with "Load more" (cursor pagination). The first page is
 * rendered on the server; later pages come from a Server Action that applies
 * the same visibility rules in the database.
 */
export function FeedList({
  initial,
  request,
  viewer,
  empty,
  headingLevel = 2,
}: {
  initial: FeedPage;
  request: FeedRequest;
  viewer: Viewer;
  empty: React.ReactNode;
  headingLevel?: 2 | 3;
}) {
  const t = useTranslations("Social.feed");
  const [posts, setPosts] = useState<PostView[]>(initial.posts);
  const [cursor, setCursor] = useState(initial.nextCursor);
  const [failed, setFailed] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function loadMore() {
    if (!cursor) return;
    setFailed(false);
    startTransition(async () => {
      try {
        const page = await loadFeedAction(request, cursor);
        if (page.error) throw new Error("feed");
        setPosts((current) => {
          const seen = new Set(current.map((p) => p.id));
          return [...current, ...page.posts.filter((p) => !seen.has(p.id))];
        });
        setCursor(page.nextCursor);
      } catch {
        setFailed(true);
      }
    });
  }

  function removed(postId: string, reason: "deleted" | "muted" | "blocked") {
    const authorId = posts.find((p) => p.id === postId)?.author.id;
    setPosts((current) =>
      reason === "deleted" ? current.filter((p) => p.id !== postId) : current.filter((p) => p.author.id !== authorId),
    );
    setNotice(t(`removed.${reason}`));
  }

  if (posts.length === 0) {
    return (
      <>
        {notice && (
          <p role="status" className="mb-4 rounded-xl bg-white px-4 py-3 text-sm text-slate shadow-soft">
            {notice}
          </p>
        )}
        {empty}
      </>
    );
  }

  return (
    <div>
      <p role="status" aria-live="polite" className={notice ? "mb-4 rounded-xl bg-white px-4 py-3 text-sm text-slate shadow-soft" : "sr-only"}>
        {notice}
      </p>
      <ol className="space-y-4" aria-label={t("listLabel")}>
        {posts.map((post) => (
          <li key={post.id}>
            <PostCard post={post} viewer={viewer} onRemoved={removed} headingLevel={headingLevel} />
          </li>
        ))}
      </ol>
      {pending && <FeedSkeleton count={1} className="mt-4" />}
      <div className="mt-6 flex flex-col items-center gap-3">
        {failed && (
          <p role="alert" className="text-sm text-destructive">
            {t("loadMoreError")}
          </p>
        )}
        {cursor ? (
          <Button variant="outline" onClick={loadMore} disabled={pending}>
            {pending ? t("loading") : t("loadMore")}
          </Button>
        ) : (
          <p className="text-sm text-slate">{t("end")}</p>
        )}
      </div>
    </div>
  );
}

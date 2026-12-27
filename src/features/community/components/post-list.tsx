"use client";

import { useTranslations } from "next-intl";
import { useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { Button } from "@/components/ui/button";
import { useCommunity } from "../hooks/use-community";
import type { Post } from "../types/community";
import { PostCard } from "./post-card";

const pageSize = 8;

export type PostListProps = {
  posts: readonly Post[];
  /** Shown when no post is left to list. */
  empty: ReactNode;
};

/** Posts in the given order, a few at a time. Give it a new key to start from the top. */
export function PostList({ posts, empty }: PostListProps) {
  const t = useTranslations("CommunityApp.feed");
  const { reactions, saved, hidden, praying } = useCommunity();
  const [limit, setLimit] = useState(pageSize);
  const list = useRef<HTMLUListElement>(null);
  const visible = posts.filter((post) => !hidden.includes(post.id));
  const shown = visible.slice(0, limit);

  function showMore() {
    flushSync(() => setLimit(limit + pageSize));
    // Continue from the first new post instead of losing the keyboard's place.
    list.current?.children[limit]?.querySelector<HTMLElement>("a")?.focus({ preventScroll: true });
  }

  if (visible.length === 0) return empty;

  return (
    <div>
      <ul ref={list} className="grid gap-3 sm:gap-5">
        {shown.map((post) => (
          <li key={post.id}>
            <PostCard post={post} reaction={reactions[post.id]} saved={saved.includes(post.id)} praying={praying.includes(post.id)} />
          </li>
        ))}
      </ul>
      {visible.length > pageSize && (
        <div className="mt-8 flex flex-col items-center gap-3">
          {shown.length < visible.length && (
            <Button variant="outline" onClick={showMore}>
              {t("loadMore")}
            </Button>
          )}
          <p role="status" className="text-body-sm text-ink-muted">
            {shown.length < visible.length ? t("shown", { shown: shown.length, total: visible.length }) : t("allShown")}
          </p>
        </div>
      )}
    </div>
  );
}

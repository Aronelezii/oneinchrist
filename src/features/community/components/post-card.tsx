"use client";

import { useTranslations } from "next-intl";
import { memo, useId, useState } from "react";
import { cn } from "@/lib/cn";
import { getMember } from "../data";
import type { Post, Reaction } from "../types/community";
import { isPrayer } from "../utils/posts";
import { CommentSection } from "./comment-section";
import { PostActions } from "./post-actions";
import { PostBody } from "./post-body";
import { PostHeader } from "./post-header";
import { PostMenu } from "./post-menu";
import { PrayButton } from "./pray-button";

export type PostCardProps = {
  post: Post;
  reaction?: Reaction;
  saved?: boolean;
  praying?: boolean;
  /** "full" on the post's own page, "preview" inside the composer. */
  mode?: "card" | "full" | "preview";
};

/** Memoised: reacting to one post redraws that post only. */
export const PostCard = memo(function PostCard({ post, reaction, saved = false, praying = false, mode = "card" }: PostCardProps) {
  const t = useTranslations("CommunityApp");
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const full = mode === "full";
  const name = (post.author && getMember(post.author)?.name) || t("post.anonymous");
  const label = t("post.by", { kind: t(`kinds.${post.kind}`), name });
  const untitled = !("title" in post);

  return (
    <article
      aria-label={label}
      className={cn(
        "-mx-5 grid gap-4 border-y p-5 sm:mx-0 sm:rounded-lg sm:border sm:p-6",
        isPrayer(post) ? "border-sage bg-sage-soft" : "bg-surface",
        mode === "preview" && "mx-0 rounded-lg border",
      )}
    >
      {full && untitled && <h1 className="sr-only">{label}</h1>}
      <PostHeader post={post} end={mode !== "preview" && <PostMenu post={post} />} />
      <PostBody post={post} full={full} />
      {mode !== "preview" && (
        <>
          {isPrayer(post) && <PrayButton postId={post.id} count={post.praying} praying={praying} />}
          <PostActions
            post={post}
            reaction={reaction}
            saved={saved}
            comments={full ? undefined : { open, panelId, onToggle: () => setOpen(!open) }}
          />
          {(open || full) && (
            <div id={panelId} className={cn("border-t pt-5", isPrayer(post) && "border-sage")}>
              <CommentSection post={post} headingLevel={full || untitled ? "h2" : "h3"} />
            </div>
          )}
        </>
      )}
    </article>
  );
});

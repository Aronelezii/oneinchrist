"use client";

import { Bookmark, MessageCircle, Share2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useCommunityActions } from "../hooks/use-community";
import type { Post, Reaction } from "../types/community";
import { canShare, countComments, isPrayer } from "../utils/posts";
import { actionStyles } from "./action-styles";
import { ReactionBar } from "./reaction-bar";

export type PostActionsProps = {
  post: Post;
  reaction?: Reaction;
  saved: boolean;
  /** Left out where the comments are always open. */
  comments?: { open: boolean; panelId: string; onToggle: () => void };
};

export function PostActions({ post, reaction, saved, comments }: PostActionsProps) {
  const t = useTranslations("CommunityApp.post");
  const { toggleSaved, open } = useCommunityActions();
  const count = countComments(post.comments);
  return (
    <div className="-mx-2.5 flex flex-wrap items-center">
      {!isPrayer(post) && <ReactionBar postId={post.id} counts={post.reactions} mine={reaction} />}
      {comments && (
        <button
          type="button"
          aria-expanded={comments.open}
          aria-controls={comments.open ? comments.panelId : undefined}
          aria-label={t("comments", { count })}
          onClick={comments.onToggle}
          className={actionStyles}
        >
          <MessageCircle aria-hidden="true" />
          {isPrayer(post) ? t("comments", { count }) : <span className="tabular-nums">{count}</span>}
        </button>
      )}
      <span className="ms-auto flex">
        {canShare(post) && (
          <button
            type="button"
            aria-label={t("share")}
            title={t("share")}
            onClick={(event) => open({ type: "share", postId: post.id }, event.currentTarget)}
            className={actionStyles}
          >
            <Share2 aria-hidden="true" />
          </button>
        )}
        <button
          type="button"
          aria-label={t(saved ? "unsaveLabel" : "saveLabel")}
          title={t(saved ? "saved" : "save")}
          onClick={() => toggleSaved(post.id)}
          className={actionStyles}
        >
          <Bookmark aria-hidden="true" className={saved ? "fill-primary text-primary" : undefined} />
        </button>
      </span>
    </div>
  );
}

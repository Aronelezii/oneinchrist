"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/cn";
import { getMember } from "../data";
import { useCommunity, useCommunityActions } from "../hooks/use-community";
import type { CommunityNotification } from "../types/community";
import { memberHref, postHref } from "../utils/posts";
import { MemberPicture } from "./member-picture";
import { PostTime } from "./post-time";

export type NotificationListProps = {
  items: readonly CommunityNotification[];
  /** Called when one is opened, so a panel can close itself. */
  onOpen?: () => void;
};

export function NotificationList({ items, onOpen }: NotificationListProps) {
  const t = useTranslations("CommunityApp.notifications");
  const { posts, read } = useCommunity();
  const { markRead } = useCommunityActions();
  return (
    <ul className="divide-y">
      {items.map(({ id, kind, actor, postId, createdAt }) => {
        const member = getMember(actor)!;
        const post = posts.find((item) => item.id === postId);
        const title = post ? ("title" in post ? post.title : `${post.body.slice(0, 40).trimEnd()}…`) : t("yourPost");
        const unread = !read.includes(id);
        return (
          <li key={id}>
            <Link
              href={post ? postHref(post) : memberHref(actor)}
              onClick={() => {
                markRead([id]);
                onOpen?.();
              }}
              className={cn("flex gap-3 px-4 py-3.5 transition-colors hover:bg-surface-muted focus-visible:-outline-offset-2", unread && "bg-sage-soft/60")}
            >
              <MemberPicture member={member} size="sm" className="mt-0.5" />
              <span className="min-w-0 flex-1 text-body-sm">
                <span className={cn("block", unread && "font-medium")}>{t(`kinds.${kind}`, { name: member.name, title })}</span>
                <span className="text-caption text-ink-muted">
                  <PostTime at={createdAt} />
                </span>
              </span>
              {unread && (
                <span className="mt-2 size-2 shrink-0 rounded-full bg-primary">
                  <span className="sr-only">{t("unread")}</span>
                </span>
              )}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

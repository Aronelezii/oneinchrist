"use client";

import { AtSign, Bell, CheckCheck, Heart, MessageCircle, Scale, ShieldAlert, UserPlus } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState, useTransition } from "react";
import { UserAvatar } from "@/components/account/user-avatar";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { loadNotificationsAction, markAllNotificationsReadAction, markNotificationReadAction } from "@/lib/social/actions";
import type { NotificationView } from "@/lib/social/queries";
import { accountRoutes, memberProfilePath, postPath } from "@/lib/site";
import { cn } from "@/lib/utils";
import { RelativeTime } from "./relative-time";

const icons = {
  post_like: Heart,
  new_follower: UserPlus,
  post_comment: MessageCircle,
  comment_reply: AtSign,
  moderation_action: ShieldAlert,
  appeal_upheld: Scale,
  appeal_reversed: Scale,
} as const;

const known = new Set(Object.keys(icons));

function hrefFor(n: NotificationView): string | null {
  switch (n.type) {
    case "post_like":
      return n.postId ? postPath(n.postId) : null;
    case "new_follower":
      return n.actor ? memberProfilePath(n.actor.username) : null;
    case "post_comment":
    case "comment_reply":
      return n.postId ? `${postPath(n.postId)}${n.commentId ? `#comment-${n.commentId}` : "#comments"}` : null;
    case "moderation_action":
    case "appeal_upheld":
    case "appeal_reversed":
      return accountRoutes.settingsSafety;
    default:
      return n.link;
  }
}

export function NotificationList({ initial }: { initial: { items: NotificationView[]; nextCursor: string | null } }) {
  const t = useTranslations("Social.notifications");
  const tModeration = useTranslations("Social.moderation.actions");
  const [items, setItems] = useState(initial.items);
  const [cursor, setCursor] = useState(initial.nextCursor);
  const [status, setStatus] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const unread = items.filter((n) => !n.isRead).length;

  function markRead(id: string) {
    setItems((list) => list.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
    startTransition(async () => {
      await markNotificationReadAction(id);
    });
  }

  function markAll() {
    const previous = items;
    setItems((list) => list.map((n) => ({ ...n, isRead: true })));
    startTransition(async () => {
      const result = await markAllNotificationsReadAction();
      if (result.ok) setStatus(t("allRead"));
      else {
        setItems(previous);
        setStatus(t("error"));
      }
    });
  }

  function loadMore() {
    startTransition(async () => {
      const page = await loadNotificationsAction(cursor);
      setItems((list) => [...list, ...page.items.filter((n) => !list.some((x) => x.id === n.id))]);
      setCursor(page.nextCursor);
    });
  }

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-line bg-white px-6 py-12 text-center">
        <Bell aria-hidden="true" className="mx-auto size-8 text-gold" />
        <p className="mt-4 font-heading text-lg font-bold text-navy">{t("emptyTitle")}</p>
        <p className="mx-auto mt-2 max-w-md leading-7 text-slate">{t("emptyText")}</p>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate">{t("unreadCount", { count: unread })}</p>
        <Button variant="outline" size="sm" onClick={markAll} disabled={pending || unread === 0}>
          <CheckCheck aria-hidden="true" />
          {t("markAll")}
        </Button>
      </div>
      <p role="status" aria-live="polite" className="sr-only">
        {status}
      </p>
      <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white shadow-soft">
        {items.map((n) => {
          const Icon = icons[n.type as keyof typeof icons] ?? Bell;
          const href = hrefFor(n);
          const actor = n.actor?.name ?? t("someone");
          const text = known.has(n.type)
            ? t(`types.${n.type as keyof typeof icons}`, {
                name: actor,
                action: n.action ? tModeration(n.action) : "",
              })
            : (n.title ?? t("generic"));
          const excerpt =
            n.type === "moderation_action"
              ? n.actionReason && t("reason", { reason: n.actionReason })
              : n.type.startsWith("appeal_")
                ? n.body
                : (n.commentExcerpt ?? n.postExcerpt ?? (known.has(n.type) ? null : n.body));
          const body = (
            <>
              <span className="relative shrink-0">
                {n.actor ? (
                  <UserAvatar url={n.actor.avatarUrl} name={n.actor.name} size={44} />
                ) : (
                  <span className="flex size-11 items-center justify-center rounded-full bg-canvas text-navy">
                    <Icon aria-hidden="true" className="size-5" />
                  </span>
                )}
                {n.actor && (
                  <span className="absolute -right-1 -bottom-1 flex size-5.5 items-center justify-center rounded-full border-2 border-white bg-navy text-white">
                    <Icon aria-hidden="true" className="size-3" />
                  </span>
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className={cn("block leading-6 text-ink", !n.isRead && "font-semibold text-navy")}>{text}</span>
                {excerpt && <span className="mt-0.5 line-clamp-2 block text-sm leading-6 text-slate">{excerpt}</span>}
                <span className="mt-1 block text-xs text-slate">
                  <RelativeTime value={n.createdAt} />
                </span>
              </span>
              {!n.isRead && (
                <>
                  <span aria-hidden="true" className="mt-2 size-2.5 shrink-0 rounded-full bg-gold" />
                  <span className="sr-only">{t("unread")}</span>
                </>
              )}
            </>
          );
          const rowClass = cn("flex w-full gap-3 px-4 py-4 text-left transition-colors hover:bg-canvas sm:px-5", !n.isRead && "bg-gold-soft/20");
          return (
            <li key={n.id}>
              {href ? (
                <Link href={href} onClick={() => !n.isRead && markRead(n.id)} className={rowClass}>
                  {body}
                </Link>
              ) : (
                <button type="button" onClick={() => !n.isRead && markRead(n.id)} className={rowClass}>
                  {body}
                </button>
              )}
            </li>
          );
        })}
      </ul>
      {cursor && (
        <div className="mt-6 text-center">
          <Button variant="outline" onClick={loadMore} disabled={pending}>
            {t("loadMore")}
          </Button>
        </div>
      )}
    </div>
  );
}

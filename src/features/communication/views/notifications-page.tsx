"use client";

import { Bell, Check, CheckCheck } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { FilterChips } from "@/features/community/components/filter-chips";
import { MemberPicture } from "@/features/community/components/member-picture";
import { getMember } from "@/features/community/data";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/cn";
import { ListTime } from "../components/message-time";
import { demoNotifications } from "../data/demo-notifications";
import { useCommunication, useCommunicationActions } from "../hooks/use-communication";
import type { CommunicationNotification } from "../types/communication";
import { isGroup } from "../utils/conversations";
import { filterNotifications, notificationFilters, notificationHref, type NotificationFilter } from "../utils/notifications";

function NotificationRow({ notification }: { notification: CommunicationNotification }) {
  const t = useTranslations("Messaging.notifications");
  const state = useCommunication();
  const { readNotifications } = useCommunicationActions();
  const { id, kind, actor, groupId, createdAt } = notification;
  const member = getMember(actor);
  const unread = !state.readNotifications.includes(id);
  const group = state.conversations.filter(isGroup).find((item) => item.id === groupId);
  return (
    <div className={cn("relative flex items-center gap-3 rounded-lg border p-4", unread ? "border-sage bg-sage-soft" : "bg-surface")}>
      <MemberPicture member={member ?? null} />
      <div className="min-w-0 flex-1">
        <Link
          href={notificationHref(notification, state)}
          onClick={() => readNotifications([id])}
          className={cn("after:absolute after:inset-0 after:rounded-lg focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-focus", unread && "font-medium")}
        >
          {unread && <span className="sr-only">{`${t("unread")}: `}</span>}
          {t(`kinds.${kind}`, { name: member?.name ?? "", group: group?.name ?? t("aGroup") })}
        </Link>
        <p className="mt-0.5 text-caption text-ink-muted">
          <ListTime at={createdAt} />
        </p>
      </div>
      {unread && (
        <IconButton label={t("markOne")} className="relative z-10 text-primary" onClick={() => readNotifications([id])}>
          <Check aria-hidden="true" />
        </IconButton>
      )}
    </div>
  );
}

export function NotificationsPage() {
  const t = useTranslations("Messaging.notifications");
  const { readNotifications: read, blocked } = useCommunication();
  const { readNotifications } = useCommunicationActions();
  const [filter, setFilter] = useState<NotificationFilter>("all");
  const all = demoNotifications.filter(({ actor }) => !blocked.includes(actor));
  const shown = filterNotifications(all, filter, read);
  const unread = filterNotifications(all, "unread", read);
  return (
    <div className="max-w-reading">
      <PageHeader
        title={t("title")}
        description={t("description")}
        actions={
          <Button variant="outline" disabled={unread.length === 0} onClick={() => readNotifications(unread.map(({ id }) => id))}>
            <CheckCheck aria-hidden="true" />
            {t("markAll")}
          </Button>
        }
      />
      <FilterChips
        className="mt-6"
        label={t("filterLabel")}
        value={filter}
        onChange={setFilter}
        options={notificationFilters.map((value) => ({ value, label: t(`filters.${value}`) }))}
      />
      {shown.length > 0 ? (
        <ul className="mt-5 grid gap-2">
          {shown.map((notification) => (
            <li key={notification.id}>
              <NotificationRow notification={notification} />
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState className="mt-5" icon={Bell} title={t("emptyTitle")} description={t("emptyBody")} />
      )}
      <p className="mt-6 text-caption text-ink-muted">{t("note")}</p>
    </div>
  );
}

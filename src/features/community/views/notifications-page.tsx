"use client";

import { BellOff } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { FilterChips } from "../components/filter-chips";
import { NotificationList } from "../components/notification-list";
import { demoNotifications } from "../data";
import { useCommunity, useCommunityActions } from "../hooks/use-community";

export function NotificationsPage() {
  const t = useTranslations("CommunityApp.notifications");
  const { read } = useCommunity();
  const { markRead } = useCommunityActions();
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const unread = demoNotifications.filter(({ id }) => !read.includes(id));
  const items = filter === "unread" ? unread : demoNotifications;
  return (
    <>
      <PageHeader title={t("title")} description={t("description")} />
      <div className="mt-6 mb-4 flex flex-wrap items-center justify-between gap-3">
        <FilterChips
          label={t("filterLabel")}
          value={filter}
          onChange={setFilter}
          options={(["all", "unread"] as const).map((value) => ({ value, label: t(`filters.${value}`) }))}
        />
        <Button variant="ghost" disabled={unread.length === 0} onClick={() => markRead(unread.map(({ id }) => id))}>
          {t("markAll")}
        </Button>
      </div>
      {items.length === 0 ? (
        <EmptyState icon={BellOff} title={t("emptyTitle")} description={t("emptyBody")} />
      ) : (
        <div className="overflow-hidden rounded-lg border bg-surface">
          <NotificationList items={items} />
        </div>
      )}
    </>
  );
}

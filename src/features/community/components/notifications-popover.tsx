"use client";

import { Bell } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@/components/ui/popover";
import { routes } from "@/config/routes";
import { Link } from "@/i18n/navigation";
import { demoNotifications } from "../data";
import { useCommunity, useCommunityActions } from "../hooks/use-community";
import { NotificationList } from "./notification-list";

export function NotificationsPopover() {
  const t = useTranslations("CommunityApp");
  const [open, setOpen] = useState(false);
  const { read } = useCommunity();
  const { markRead } = useCommunityActions();
  const unread = demoNotifications.filter(({ id }) => !read.includes(id));
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger render={<IconButton label={t("header.notifications", { count: unread.length })} className="relative" />}>
        <Bell aria-hidden="true" />
        {unread.length > 0 && (
          <span aria-hidden="true" className="absolute end-1 top-1 grid min-w-4.5 place-items-center rounded-full bg-primary px-1 text-[0.6875rem] leading-4.5 font-semibold text-on-dark">
            {unread.length}
          </span>
        )}
      </PopoverTrigger>
      <PopoverContent>
        <div className="flex min-h-14 items-center justify-between gap-3 border-b ps-4 pe-2">
          <PopoverTitle className="text-heading-4">{t("notifications.title")}</PopoverTitle>
          {unread.length > 0 && (
            <Button variant="ghost" className="px-2 text-caption text-primary" onClick={() => markRead(unread.map(({ id }) => id))}>
              {t("notifications.markAll")}
            </Button>
          )}
        </div>
        <NotificationList items={demoNotifications.slice(0, 5)} onOpen={() => setOpen(false)} />
        <Link
          href={routes.community.notifications}
          onClick={() => setOpen(false)}
          className="flex min-h-12 items-center justify-center border-t text-body-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:-outline-offset-2"
        >
          {t("notifications.seeAll")}
        </Link>
      </PopoverContent>
    </Popover>
  );
}

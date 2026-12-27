"use client";

import { BellOff, Ellipsis, Pin } from "lucide-react";
import { useTranslations } from "next-intl";
import { NavLink } from "@/components/layout/nav-link";
import { cn } from "@/lib/cn";
import { useMessageText } from "../hooks/use-message-text";
import type { Conversation } from "../types/communication";
import { conversationHref, conversationName } from "../utils/conversations";
import { ConversationMenu } from "./conversation-menu";
import { ConversationPicture } from "./conversation-picture";
import { ListTime } from "./message-time";

/** One row of the inbox. The whole row opens the conversation. */
export function ConversationPreview({ conversation }: { conversation: Conversation }) {
  const t = useTranslations("Messaging.conversation");
  const { previewText } = useMessageText();
  const { kind, unread, pinned, notify } = conversation;
  const last = conversation.messages.at(-1);
  return (
    <div className="group relative flex items-center gap-3 rounded-lg px-3 py-3 transition-colors hover:bg-surface-muted has-[a[aria-current=page]]:bg-sage-soft">
      <ConversationPicture conversation={conversation} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <NavLink
            href={conversationHref(conversation)}
            className={cn("truncate text-body-sm after:absolute after:inset-0 after:rounded-lg focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-focus", unread ? "font-semibold" : "font-medium")}
          >
            <span className="sr-only">{`${t(kind === "group" ? "group" : "personal")}: `}</span>
            {conversationName(conversation)}
          </NavLink>
          <span className="flex shrink-0 gap-1 text-ink-muted [&_svg]:size-3.5">
            {pinned && <Pin role="img" aria-label={t("pinned")} />}
            {notify === "none" && <BellOff role="img" aria-label={t("muted")} />}
          </span>
          {last && (
            <span className={cn("ms-auto shrink-0 text-caption", unread ? "font-semibold text-primary" : "text-ink-muted")}>
              <ListTime at={last.sentAt} />
            </span>
          )}
        </div>
        <div className="flex items-center gap-2 pe-8">
          <p className={cn("min-w-0 flex-1 truncate text-body-sm", unread ? "text-ink" : "text-ink-muted")}>{previewText(last, kind)}</p>
          {unread > 0 && (
            <span className="grid min-w-5 shrink-0 place-items-center rounded-full bg-primary px-1.5 text-[0.75rem] leading-5 font-semibold text-on-dark tabular-nums">
              <span aria-hidden="true">{unread}</span>
              <span className="sr-only">{t("unread", { count: unread })}</span>
            </span>
          )}
        </div>
      </div>
      <ConversationMenu conversation={conversation} className="absolute end-1 bottom-0.5 text-ink-muted">
        <Ellipsis aria-hidden="true" />
      </ConversationMenu>
    </div>
  );
}

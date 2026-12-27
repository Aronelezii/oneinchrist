"use client";

import { useTranslations } from "next-intl";
import { Fragment, useEffect, useRef, type ReactNode } from "react";
import { useMessageText } from "../hooks/use-message-text";
import type { Conversation } from "../types/communication";
import { buildThread, conversationName } from "../utils/conversations";
import { goToMessage, MessageItem, type MessageMode } from "./message-item";
import { DayLabel } from "./message-time";

function Divider({ children }: { children: ReactNode }) {
  return (
    <div className="mt-7 mb-2 flex items-center gap-4 text-caption font-medium text-ink-muted before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">
      {children}
    </div>
  );
}

type MessageHistoryProps = { conversation: Conversation; intro: ReactNode; onMode: (mode: MessageMode) => void };

/** The messages, oldest first. The reversed column keeps the newest in view without any script. */
export function MessageHistory({ conversation, intro, onMode }: MessageHistoryProps) {
  const t = useTranslations("Messaging");
  const { eventText } = useMessageText();
  const scroller = useRef<HTMLDivElement>(null);
  const { id, kind, messages, newFrom } = conversation;
  const rows = buildThread(messages, newFrom);
  const lastLocal = messages.findLast((message) => message.id.startsWith("local-"))?.id;

  // Search results lead to one message through the end of the address.
  useEffect(() => {
    const target = decodeURIComponent(window.location.hash.slice(1));
    if (target) goToMessage(target);
  }, []);

  useEffect(() => {
    if (lastLocal && scroller.current) scroller.current.scrollTop = 0;
  }, [lastLocal]);

  return (
    <div
      ref={scroller}
      role="region"
      aria-label={t("chat.history", { name: conversationName(conversation) })}
      tabIndex={0}
      className="flex min-h-0 flex-1 flex-col-reverse overflow-x-hidden overflow-y-auto overscroll-contain [scrollbar-width:thin] focus-visible:-outline-offset-2"
    >
      <div role="log" className="mx-auto w-full max-w-3xl px-4 pt-6 pb-4 sm:px-6">
        {intro}
        {rows.map((row) => {
          const { message } = row;
          const original =
            message.kind === "text" && message.replyTo ? messages.find((item) => item.id === message.replyTo) : undefined;
          return (
            <Fragment key={message.id}>
              {row.newDay && (
                <Divider>
                  <DayLabel at={message.sentAt} />
                </Divider>
              )}
              {row.firstUnread && (
                <p className="mt-5 text-center text-caption font-semibold text-primary">
                  <span className="rounded-full bg-sage-soft px-3 py-1">{t("chat.newMessages")}</span>
                </p>
              )}
              {message.kind === "event" ? (
                <p className="mt-4 text-center text-caption text-ink-muted">{eventText(message)}</p>
              ) : (
                <MessageItem
                  row={row}
                  message={message}
                  original={original?.kind === "text" ? original : undefined}
                  conversationId={id}
                  group={kind === "group"}
                  onMode={onMode}
                />
              )}
            </Fragment>
          );
        })}
      </div>
    </div>
  );
}

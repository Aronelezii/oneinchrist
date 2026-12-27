"use client";

import { Copy, Ellipsis, FileText, Flag, Pencil, Reply, Trash2 } from "lucide-react";
import Image from "next/image";
import { useFormatter, useTranslations } from "next-intl";
import { memo, useRef } from "react";
import { Photo } from "@/components/shared/photo";
import { Dropdown, DropdownContent, DropdownGroup, DropdownItem, DropdownLabel, DropdownSeparator, DropdownTrigger } from "@/components/ui/dropdown";
import { IconButton } from "@/components/ui/icon-button";
import { MemberPicture } from "@/features/community/components/member-picture";
import { getMember } from "@/features/community/data";
import { currentMemberId as me } from "@/features/community/data/demo-members";
import { useNotify } from "@/hooks/use-notify";
import { cn } from "@/lib/cn";
import { useCommunication, useCommunicationActions } from "../hooks/use-communication";
import { useMessageText } from "../hooks/use-message-text";
import { messageReactions, type Attachment, type MessageReaction, type TextMessage } from "../types/communication";
import type { Row } from "../utils/conversations";
import { ClockTime } from "./message-time";

export type MessageMode = { type: "reply" | "edit"; message: TextMessage };

export const messageElementId = (id: string) => `message-${id}`;

/** Brings a message into view, moves focus there and tints it for a moment. */
export function goToMessage(id: string) {
  const element = document.getElementById(messageElementId(id));
  element?.scrollIntoView({ block: "center" });
  element?.focus({ preventScroll: true });
  element?.animate([{ backgroundColor: "var(--color-sage)" }, { backgroundColor: "transparent" }], { duration: 1800, easing: "ease-in" });
}

export function AttachmentView({ attachment }: { attachment: Attachment }) {
  const t = useTranslations("Messaging.message");
  const format = useFormatter();
  if (attachment.kind === "file") {
    const kilobytes = format.number(Math.max(1, Math.round(attachment.bytes / 1024)), { style: "unit", unit: "kilobyte" });
    return (
      <div className="flex items-center gap-3 rounded-md border bg-surface p-3 text-ink">
        <FileText aria-hidden="true" className="size-6 shrink-0 text-primary" />
        <div className="min-w-0">
          <p className="truncate text-body-sm font-medium">{attachment.name}</p>
          <p className="text-caption text-ink-muted">{`${kilobytes} · ${t("fileNote")}`}</p>
        </div>
      </div>
    );
  }
  if ("photo" in attachment) return <Photo id={attachment.photo} sizes="20rem" className="aspect-4/3 w-72 max-w-full rounded-md" />;
  return (
    <div className="relative aspect-4/3 w-72 max-w-full overflow-hidden rounded-md bg-surface-muted">
      <Image src={attachment.url} alt={t("attachedPhoto", { name: attachment.name })} fill unoptimized className="object-cover" />
    </div>
  );
}

type MessageMenuProps = { message: TextMessage; conversationId: string; onMode: (mode: MessageMode) => void };

function MessageMenu({ message, conversationId, onMode }: MessageMenuProps) {
  const t = useTranslations("Messaging.message");
  const trigger = useRef<HTMLButtonElement>(null);
  const { name } = useMessageText();
  const notify = useNotify();
  const { react, open } = useCommunicationActions();
  const mine = message.author === me;

  async function copy() {
    try {
      await navigator.clipboard.writeText(message.body);
      notify(t("copied"));
    } catch {
      notify(t("copyFailed"));
    }
  }

  return (
    <Dropdown>
      <DropdownTrigger
        render={
          <IconButton
            ref={trigger}
            size="sm"
            label={t("options", { name: name(message.author) })}
            className="text-ink-muted opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100 data-popup-open:opacity-100 pointer-coarse:size-11 pointer-coarse:opacity-100"
          />
        }
      >
        <Ellipsis aria-hidden="true" />
      </DropdownTrigger>
      <DropdownContent align={mine ? "end" : "start"}>
        <DropdownGroup>
          <DropdownLabel>{t("react")}</DropdownLabel>
          <div className="flex">
            {messageReactions.map((reaction) => (
              <DropdownItem
                key={reaction}
                aria-label={t(`reactions.${reaction}`)}
                onClick={() => react(conversationId, message.id, reaction)}
                className={cn("size-11 justify-center p-0 text-heading-4", message.reactions[reaction]?.includes(me) && "bg-sage-soft")}
              >
                {reaction}
              </DropdownItem>
            ))}
          </div>
        </DropdownGroup>
        <DropdownSeparator />
        <DropdownItem onClick={() => onMode({ type: "reply", message })}>
          <Reply aria-hidden="true" className="rtl:-scale-x-100" />
          {t("reply")}
        </DropdownItem>
        {message.body && (
          <DropdownItem onClick={copy}>
            <Copy aria-hidden="true" />
            {t("copy")}
          </DropdownItem>
        )}
        {mine ? (
          <>
            {message.body && (
              <DropdownItem onClick={() => onMode({ type: "edit", message })}>
                <Pencil aria-hidden="true" />
                {t("edit")}
              </DropdownItem>
            )}
            <DropdownItem tone="danger" onClick={() => open({ type: "confirm", step: { kind: "deleteMessage", conversationId, messageId: message.id } }, trigger.current)}>
              <Trash2 aria-hidden="true" />
              {t("delete")}
            </DropdownItem>
          </>
        ) : (
          <DropdownItem tone="danger" onClick={() => open({ type: "report", target: { kind: "message", member: message.author } }, trigger.current)}>
            <Flag aria-hidden="true" />
            {t("report")}
          </DropdownItem>
        )}
      </DropdownContent>
    </Dropdown>
  );
}

function Reactions({ message, conversationId }: { message: TextMessage; conversationId: string }) {
  const t = useTranslations("Messaging.message");
  const format = useFormatter();
  const { react } = useCommunicationActions();
  const given = Object.entries(message.reactions) as [MessageReaction, string[]][];
  if (given.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-1.5">
      {given.map(([reaction, people]) => (
        <button
          key={reaction}
          type="button"
          aria-pressed={people.includes(me)}
          aria-label={t("reactionCount", { reaction: t(`reactions.${reaction}`), count: people.length })}
          onClick={() => react(conversationId, message.id, reaction)}
          className="inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-full border bg-surface px-2.5 text-caption tabular-nums transition-colors hover:border-primary aria-pressed:border-primary aria-pressed:bg-sage-soft pointer-coarse:min-h-11 pointer-coarse:px-3.5"
        >
          <span aria-hidden="true">{reaction}</span>
          <span aria-hidden="true">{format.number(people.length)}</span>
        </button>
      ))}
    </div>
  );
}

type MessageItemProps = {
  row: Row;
  message: TextMessage;
  /** The message this one answers, if it is still there. */
  original?: TextMessage;
  conversationId: string;
  group: boolean;
  onMode: (mode: MessageMode) => void;
};

/** One message. Sent ones sit at the end in sage, received ones at the start in white. */
export const MessageItem = memo(function MessageItem({ row, message, original, conversationId, group, onMode }: MessageItemProps) {
  const t = useTranslations("Messaging");
  const { name, shortText } = useMessageText();
  const { open } = useCommunicationActions();
  const { blocked } = useCommunication();
  const mine = message.author === me;
  const gone = message.deleted || blocked.includes(message.author);

  return (
    <div
      id={messageElementId(message.id)}
      tabIndex={-1}
      className={cn("group flex scroll-my-6 gap-2.5 rounded-lg outline-offset-4", mine && "flex-row-reverse", row.firstOfGroup ? "mt-5" : "mt-1")}
    >
      {group && !mine && (
        <div className="w-8 shrink-0">{row.firstOfGroup && <MemberPicture member={getMember(message.author) ?? null} size="sm" className="mt-6" />}</div>
      )}
      <div className={cn("flex max-w-[min(34rem,82%)] min-w-0 flex-col gap-1.5", mine ? "items-end" : "items-start")}>
        {row.firstOfGroup &&
          (group && !mine ? (
            <button
              type="button"
              onClick={(event) => open({ type: "profile", member: message.author }, event.currentTarget)}
              className="-my-1 cursor-pointer rounded-sm py-1 text-caption font-medium text-primary underline-offset-4 hover:underline"
            >
              {name(message.author)}
            </button>
          ) : (
            <span className="sr-only">{name(message.author)}</span>
          ))}
        <div className={cn("flex max-w-full items-center gap-1", mine && "flex-row-reverse")}>
          <div
            className={cn(
              "min-w-0 rounded-lg px-4 py-2.5",
              gone ? "border border-dashed border-line-strong text-body-sm text-ink-muted" : mine ? "bg-sage-soft text-forest" : "border bg-surface",
              row.lastOfGroup && (mine ? "rounded-ee-sm" : "rounded-es-sm"),
            )}
          >
            {gone ? (
              shortText(message)
            ) : (
              <>
                {original && (
                  <button
                    type="button"
                    title={t("message.goToOriginal")}
                    onClick={() => goToMessage(original.id)}
                    className="mb-2 block w-full cursor-pointer rounded-sm border-s-2 border-primary ps-3 text-start text-caption"
                  >
                    <span className="block font-medium">{name(original.author)}</span>
                    <span className="line-clamp-2 text-ink-muted">{shortText(original)}</span>
                  </button>
                )}
                {message.attachment && (
                  <div className={cn(message.body && "mb-2")}>
                    <AttachmentView attachment={message.attachment} />
                  </div>
                )}
                {message.body && <p className="wrap-anywhere whitespace-pre-wrap">{message.body}</p>}
              </>
            )}
          </div>
          {!gone && <MessageMenu message={message} conversationId={conversationId} onMode={onMode} />}
        </div>
        {!gone && <Reactions message={message} conversationId={conversationId} />}
        {row.lastOfGroup && (
          <p className="text-caption text-ink-muted">
            <ClockTime at={message.sentAt} />
            {message.edited && ` · ${t("message.edited")}`}
          </p>
        )}
        {!row.lastOfGroup && message.edited && <p className="text-caption text-ink-muted">{t("message.edited")}</p>}
      </div>
    </div>
  );
});

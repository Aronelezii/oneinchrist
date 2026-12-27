"use client";

import { Archive, ArchiveRestore, Ban, Bell, BellOff, Flag, LogOut, MailOpen, Mail, Pin, PinOff, Trash2, UserRound } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef, type ReactNode } from "react";
import { Dropdown, DropdownContent, DropdownItem, DropdownSeparator, DropdownTrigger } from "@/components/ui/dropdown";
import { IconButton } from "@/components/ui/icon-button";
import { useCommunication, useCommunicationActions } from "../hooks/use-communication";
import type { Conversation } from "../types/communication";
import { conversationName } from "../utils/conversations";

type ConversationMenuProps = { conversation: Conversation; className?: string; children: ReactNode };

/** Everything that can be done with a whole conversation, in the list and in its header. */
export function ConversationMenu({ conversation, className, children }: ConversationMenuProps) {
  const t = useTranslations("Messaging.menu");
  const trigger = useRef<HTMLButtonElement>(null);
  const actions = useCommunicationActions();
  const blocked = useCommunication().blocked.includes(conversation.id);
  const { id, kind, pinned, archived, unread, notify } = conversation;
  const muted = notify === "none";
  const group = kind === "group";
  const open = (overlay: Parameters<typeof actions.open>[0]) => actions.open(overlay, trigger.current);

  return (
    <Dropdown>
      <DropdownTrigger render={<IconButton ref={trigger} label={t("label", { name: conversationName(conversation) })} className={className} />}>
        {children}
      </DropdownTrigger>
      <DropdownContent align="end">
        {!archived && (
          <DropdownItem onClick={() => actions.togglePin(id)}>
            {pinned ? <PinOff aria-hidden="true" /> : <Pin aria-hidden="true" />}
            {t(pinned ? "unpin" : "pin")}
          </DropdownItem>
        )}
        <DropdownItem onClick={() => (unread ? actions.markRead(id) : actions.markUnread(id))}>
          {unread ? <MailOpen aria-hidden="true" /> : <Mail aria-hidden="true" />}
          {t(unread ? "markRead" : "markUnread")}
        </DropdownItem>
        <DropdownItem onClick={() => actions.setNotify(id, muted ? "all" : "none")}>
          {muted ? <Bell aria-hidden="true" /> : <BellOff aria-hidden="true" />}
          {t(muted ? "unmute" : "mute")}
        </DropdownItem>
        <DropdownItem onClick={() => actions.toggleArchive(id, archived)}>
          {archived ? <ArchiveRestore aria-hidden="true" /> : <Archive aria-hidden="true" />}
          {t(archived ? "unarchive" : "archive")}
        </DropdownItem>
        {!group && (
          <DropdownItem onClick={() => open({ type: "profile", member: id })}>
            <UserRound aria-hidden="true" />
            {t("viewProfile")}
          </DropdownItem>
        )}
        <DropdownSeparator />
        <DropdownItem tone="danger" onClick={() => open({ type: "report", target: group ? { kind: "group", groupId: id } : { kind: "member", member: id } })}>
          <Flag aria-hidden="true" />
          {t("report")}
        </DropdownItem>
        {!group && (
          <DropdownItem tone="danger" onClick={() => (blocked ? actions.unblock(id) : open({ type: "confirm", step: { kind: "block", member: id } }))}>
            <Ban aria-hidden="true" />
            {t(blocked ? "unblock" : "block")}
          </DropdownItem>
        )}
        <DropdownItem tone="danger" onClick={() => open({ type: "confirm", step: { kind: "removeConversation", conversationId: id, group } })}>
          <Trash2 aria-hidden="true" />
          {t("remove")}
        </DropdownItem>
        {group && (
          <DropdownItem tone="danger" onClick={() => open({ type: "confirm", step: { kind: "leaveGroup", groupId: id } })}>
            <LogOut aria-hidden="true" />
            {t("leave")}
          </DropdownItem>
        )}
      </DropdownContent>
    </Dropdown>
  );
}

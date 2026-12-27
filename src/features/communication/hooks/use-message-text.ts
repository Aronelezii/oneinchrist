"use client";

import { useTranslations } from "next-intl";
import { getMember } from "@/features/community/data";
import { currentMemberId as me } from "@/features/community/data/demo-members";
import type { Conversation, EventMessage, Message, TextMessage } from "../types/communication";
import { useCommunication } from "./use-communication";

/** Turns messages into one line of text, for previews, quotes and events. */
export function useMessageText() {
  const t = useTranslations("Messaging");
  const { blocked } = useCommunication();
  const name = (id: string) => (id === me ? t("conversation.you") : (getMember(id)?.name ?? ""));

  const eventText = ({ event, author, member }: EventMessage) =>
    t(`events.${event}`, { author: name(author), member: member ? name(member) : "" });

  function shortText({ author, body, attachment, deleted }: TextMessage) {
    if (blocked.includes(author)) return t("conversation.hidden");
    if (deleted) return t("conversation.deleted");
    if (body) return body;
    return attachment?.kind === "file" ? t("conversation.file", { name: attachment.name }) : t("conversation.photo");
  }

  function previewText(message: Message | undefined, kind: Conversation["kind"]) {
    if (!message) return t("conversation.noMessages");
    if (message.kind === "event") return eventText(message);
    const text = shortText(message);
    if (message.author === me) return t("conversation.youSaid", { text });
    return kind === "group" ? t("conversation.personSaid", { name: name(message.author).split(" ")[0], text }) : text;
  }

  return { name, eventText, shortText, previewText };
}

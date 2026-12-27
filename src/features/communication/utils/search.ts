import { getMember } from "@/features/community/data";
import type { Member } from "@/features/community/types/community";
import { matches, memberMatches, normalize } from "@/features/community/utils/search";
import type { Conversation, TextMessage } from "../types/communication";
import { byActivity, conversationName, isGroup, isListed } from "./conversations";
import type { CommunicationState } from "./reducer";

export const searchFilters = ["all", "personal", "groups", "people", "messages"] as const;
export type SearchFilter = (typeof searchFilters)[number];

export type MessageHit = { conversation: Conversation; message: TextMessage };

export type SearchResults = { personal: Conversation[]; groups: Conversation[]; people: Member[]; messages: MessageHit[] };

/** Looks through the visitor's own demonstration conversations and connections, nowhere else. */
export function searchCommunication(state: CommunicationState, query: string): SearchResults {
  if (!query.trim()) return { personal: [], groups: [], people: [], messages: [] };
  const listed = state.conversations.filter((item) => isListed(item, state.blocked)).sort(byActivity);
  return {
    personal: listed.filter((item) => !isGroup(item) && matches(query, [conversationName(item)])),
    groups: listed.filter((item) => isGroup(item) && matches(query, [item.name, item.description])),
    people: state.connections.map(({ member }) => getMember(member)!).filter((member) => memberMatches(member, query)),
    messages: listed
      .flatMap((conversation) =>
        conversation.messages.flatMap((message) =>
          message.kind === "text" && !state.blocked.includes(message.author) && matches(query, [message.body]) ? [{ conversation, message }] : []))
      .sort((a, b) => Date.parse(b.message.sentAt) - Date.parse(a.message.sentAt)),
  };
}

/** The part of a long message around the first match. */
export function snippet(body: string, query: string, length = 120) {
  if (body.length <= length) return body;
  const word = normalize(query).split(/\s+/).find(Boolean) ?? "";
  const start = Math.max(0, normalize(body).indexOf(word) - 40);
  const end = start + length;
  return `${start > 0 ? "…" : ""}${body.slice(start, end).trim()}${end < body.length ? "…" : ""}`;
}

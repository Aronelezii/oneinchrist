import { routes } from "@/config/routes";
import { getMember } from "@/features/community/data";
import { currentMemberId as me } from "@/features/community/data/demo-members";
import type { Member } from "@/features/community/types/community";
import { matches } from "@/features/community/utils/search";
import type { Conversation, GroupConversation, Message, TextMessage } from "../types/communication";
import { connectionStatus, emptyConversation, type CommunicationState } from "./reducer";

export const inboxSections = ["all", "personal", "groups", "unread", "archived"] as const;
export type InboxSection = (typeof inboxSections)[number];

export function conversationHref({ id, kind }: Pick<Conversation, "id" | "kind">) {
  return kind === "group" ? `${routes.messages.groups}/${id}` : `${routes.messages.inbox}/${id}`;
}

export const messageHref = (member: string) => conversationHref({ id: member, kind: "direct" });

export function conversationName(conversation: Conversation) {
  return conversation.kind === "group" ? conversation.name : (getMember(conversation.id)?.name ?? "");
}

export const isGroup = (conversation: Conversation): conversation is GroupConversation => conversation.kind === "group";

/** Joined groups, and people who aren't blocked. Invitations wait on the groups page. */
export function isListed(conversation: Conversation, blocked: readonly string[]) {
  if (conversation.removed) return false;
  return isGroup(conversation) ? !conversation.invitedBy : !blocked.includes(conversation.id);
}

const lastTime = ({ messages }: Conversation) => Date.parse(messages.at(-1)?.sentAt ?? "1970-01-01T00:00:00Z");

/** Pinned first, then the latest activity. */
export function byActivity(a: Conversation, b: Conversation) {
  return Number(b.pinned) - Number(a.pinned) || lastTime(b) - lastTime(a);
}

export function selectInbox(state: Pick<CommunicationState, "conversations" | "blocked">, section: InboxSection, query = "") {
  return state.conversations
    .filter((item) => isListed(item, state.blocked))
    .filter((item) => {
      if (section === "archived") return item.archived;
      if (item.archived) return false;
      if (section === "personal") return item.kind === "direct";
      if (section === "groups") return item.kind === "group";
      return section === "unread" ? item.unread > 0 : true;
    })
    .filter((item) => !query.trim() || matches(query, [conversationName(item)]))
    .sort(byActivity);
}

/** An existing conversation, or an empty one with a member nobody has written to yet. */
export function findConversation(state: CommunicationState, id: string, kind: Conversation["kind"]): Conversation | undefined {
  const known = state.conversations.find((item) => item.id === id && item.kind === kind);
  if (known || kind === "group") return known;
  return getMember(id) && id !== me ? emptyConversation(id) : undefined;
}

/** Conversations with something new, leaving out the archived ones. */
export function countUnread(state: Pick<CommunicationState, "conversations" | "blocked">) {
  return selectInbox(state, "unread").length;
}

export type Row = { message: Message; newDay: boolean; firstOfGroup: boolean; lastOfGroup: boolean; firstUnread: boolean };

const closeInTime = 5 * 60_000;

/**
 * Prepares messages for display. Messages by one person within five minutes
 * form a group, which shows the name and picture once.
 */
export function buildThread(messages: readonly Message[], newFrom?: string): Row[] {
  const day = ({ sentAt }: Message) => sentAt.slice(0, 10);
  const together = (a: Message | undefined, b: Message | undefined) =>
    Boolean(a && b && a.kind === "text" && b.kind === "text" && a.author === b.author && day(a) === day(b) && Date.parse(b.sentAt) - Date.parse(a.sentAt) <= closeInTime);
  const firstUnread = newFrom ? messages.findIndex(({ id }) => id === newFrom) : -1;
  return messages.map((message, index) => {
    const before = messages[index - 1];
    return {
      message,
      newDay: !before || day(before) !== day(message),
      firstUnread: index === firstUnread,
      firstOfGroup: index === firstUnread || !together(before, message),
      lastOfGroup: index + 1 === firstUnread || !together(message, messages[index + 1]),
    };
  });
}

export type SharedItem = { message: TextMessage; attachment: NonNullable<TextMessage["attachment"]> };

/** Photos and files of a conversation, newest first. */
export function sharedMedia(conversation: Conversation): SharedItem[] {
  return conversation.messages
    .flatMap((message) => (message.kind === "text" && message.attachment ? [{ message, attachment: message.attachment }] : []))
    .reverse();
}

export function sharedInterests(member: Member) {
  const mine = getMember(me)?.interests ?? [];
  return member.interests.filter((topic) => mine.includes(topic));
}

/** Groups the visitor has joined that the member is in too. */
export function sharedGroups(state: Pick<CommunicationState, "conversations">, member: string) {
  return state.conversations.filter(isGroup).filter((group) => !group.invitedBy && group.members.includes(member));
}

/** People to connect with: those with the most groups and interests in common first. */
export function suggestConnections(state: CommunicationState, members: readonly Member[]) {
  const score = (member: Member) => sharedGroups(state, member.id).length * 2 + sharedInterests(member).length;
  return members
    .filter(({ id }) => id !== me && !state.blocked.includes(id) && connectionStatus(state, id) === "none")
    .sort((a, b) => score(b) - score(a));
}

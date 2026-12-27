import { currentMemberId as me } from "@/features/community/data/demo-members";
import { demoConnections, demoIncomingConnections, demoMessageRequests, demoOutgoingConnections } from "../data/demo-connections";
import { demoConversations } from "../data/demo-conversations";
import { demoGroups } from "../data/demo-groups";
import { initiallyReadNotifications } from "../data/demo-notifications";
import type {
  Connection, Conversation, DirectConversation, EventMessage, GroupConversation, GroupInfo, IncomingConnection, Message, MessageReaction,
  MessageRequest, NotifyLevel, OutgoingConnection, Preferences, TextMessage,
} from "../types/communication";

/** Everything the visitor changes. It lives in memory and starts over on reload. */
export type CommunicationState = {
  conversations: Conversation[];
  requests: MessageRequest[];
  /** Newest first. */
  connections: Connection[];
  incoming: IncomingConnection[];
  outgoing: OutgoingConnection[];
  blocked: string[];
  readNotifications: string[];
  preferences: Preferences;
};

export const initialState: CommunicationState = {
  conversations: [...demoConversations, ...demoGroups],
  requests: demoMessageRequests,
  connections: demoConnections,
  incoming: demoIncomingConnections,
  outgoing: demoOutgoingConnections,
  blocked: [],
  readNotifications: initiallyReadNotifications,
  preferences: { requestsFrom: "everyone", groupNotify: "all" },
};

/** Given by the caller, so the reducer itself never looks at a clock. */
export type Stamp = { id: string; sentAt: string };

export type CommunicationAction =
  | { type: "send"; conversationId: string; message: TextMessage }
  | { type: "edit"; conversationId: string; messageId: string; body: string }
  | { type: "deleteMessage"; conversationId: string; messageId: string }
  | { type: "react"; conversationId: string; messageId: string; reaction: MessageReaction }
  | { type: "read" | "markUnread" | "togglePin" | "toggleArchive" | "removeConversation"; conversationId: string }
  | { type: "notify"; conversationId: string; level: NotifyLevel }
  | { type: "createGroup"; info: GroupInfo; members: string[]; stamp: Stamp }
  | { type: "editGroup"; groupId: string; info: GroupInfo; stamp: Stamp }
  | { type: "addMembers"; groupId: string; members: string[]; stamp: Stamp }
  | { type: "removeMember"; groupId: string; member: string; stamp: Stamp }
  | { type: "acceptInvitation"; groupId: string; stamp: Stamp }
  /** Also declines an invitation. */
  | { type: "leaveGroup"; groupId: string }
  | { type: "acceptRequest"; member: string }
  | { type: "declineRequest"; member: string }
  | { type: "connect"; member: string; stamp: Stamp }
  | { type: "cancelConnection" | "declineConnection" | "removeConnection"; member: string }
  | { type: "acceptConnection"; member: string; stamp: Stamp }
  | { type: "block" | "unblock"; member: string }
  | { type: "readNotifications"; ids: string[] }
  | { type: "preferences"; change: Partial<Preferences> }
  | { type: "reset" };

export function emptyConversation(member: string): DirectConversation {
  return { id: member, kind: "direct", messages: [], unread: 0, pinned: false, archived: false, removed: false, notify: "all" };
}

const without = <T extends { member: string }>(list: T[], member: string) => list.filter((item) => item.member !== member);

function changeConversation(state: CommunicationState, id: string, change: (conversation: Conversation) => Conversation): CommunicationState {
  return { ...state, conversations: state.conversations.map((item) => (item.id === id ? change(item) : item)) };
}

function changeGroup(state: CommunicationState, id: string, change: (group: GroupConversation) => GroupConversation) {
  return changeConversation(state, id, (item) => (item.kind === "group" ? change(item) : item));
}

function changeMessage(state: CommunicationState, conversationId: string, messageId: string, change: (message: TextMessage) => TextMessage) {
  return changeConversation(state, conversationId, (item) => ({
    ...item,
    messages: item.messages.map((message) => (message.id === messageId && message.kind === "text" ? change(message) : message)),
  }));
}

/** Puts messages into a conversation, starting it when it does not exist yet, and brings it back to the inbox. */
function addMessages(state: CommunicationState, conversationId: string, messages: Message[], unread = 0): CommunicationState {
  const known = state.conversations.some(({ id }) => id === conversationId);
  const start = known ? state : { ...state, conversations: [...state.conversations, emptyConversation(conversationId)] };
  return changeConversation(start, conversationId, (item) => ({
    ...item, messages: [...item.messages, ...messages], unread, removed: false, archived: false, newFrom: undefined,
  }));
}

/** Clears the count, and remembers where the new messages began. */
function openConversation(item: Conversation): Conversation {
  if (!item.unread) return item;
  const first = item.messages.at(-item.unread);
  return { ...item, unread: 0, newFrom: first && first.author !== me ? first.id : undefined };
}

/** Moves a request's messages into the inbox. */
function acceptRequest(state: CommunicationState, member: string): CommunicationState {
  const request = state.requests.find(({ from }) => from === member);
  if (!request) return state;
  const messages: Message[] = request.bodies.map((body, index) => ({
    id: `request-${member}-${index}`, author: member, sentAt: request.sentAt, kind: "text", body, reactions: {},
  }));
  return addMessages({ ...state, requests: state.requests.filter((item) => item !== request) }, member, messages, messages.length);
}

function toggleReaction(message: TextMessage, reaction: MessageReaction): TextMessage {
  const mine = message.reactions[reaction]?.includes(me);
  // One reaction per person: a new one replaces the last, the same one takes it back.
  const others = Object.entries(message.reactions).map(([key, people]) => [key, people.filter((id) => id !== me)] as const);
  const reactions: TextMessage["reactions"] = Object.fromEntries(others.filter(([, people]) => people.length > 0));
  if (!mine) reactions[reaction] = [...(reactions[reaction] ?? []), me];
  return { ...message, reactions };
}

const event = ({ id, sentAt }: Stamp, part: Pick<EventMessage, "event" | "member">, index = 0): EventMessage => ({
  id: index ? `${id}-${index}` : id, author: me, sentAt, kind: "event", ...part,
});

export function communicationReducer(state: CommunicationState, action: CommunicationAction): CommunicationState {
  switch (action.type) {
    case "send":
      if (state.blocked.includes(action.conversationId)) return state;
      // Writing to someone who asked to write is the same as accepting.
      return addMessages(acceptRequest(state, action.conversationId), action.conversationId, [action.message]);
    case "edit":
      return changeMessage(state, action.conversationId, action.messageId, (message) =>
        message.author !== me || message.deleted || message.body === action.body ? message : { ...message, body: action.body, edited: true });
    case "deleteMessage":
      return changeMessage(state, action.conversationId, action.messageId, (message) =>
        message.author !== me
          ? message
          : { id: message.id, author: me, sentAt: message.sentAt, kind: "text", body: "", reactions: {}, deleted: true });
    case "react":
      return changeMessage(state, action.conversationId, action.messageId, (message) => (message.deleted ? message : toggleReaction(message, action.reaction)));
    case "read":
      return { ...state, conversations: state.conversations.map((item) => (item.id === action.conversationId ? openConversation(item) : item.newFrom ? { ...item, newFrom: undefined } : item)) };
    case "markUnread":
      return changeConversation(state, action.conversationId, (item) => ({ ...item, unread: Math.max(item.unread, 1) }));
    case "togglePin":
      return changeConversation(state, action.conversationId, (item) => ({ ...item, pinned: !item.pinned }));
    case "toggleArchive":
      return changeConversation(state, action.conversationId, (item) => ({ ...item, archived: !item.archived, pinned: false }));
    case "removeConversation":
      return changeConversation(state, action.conversationId, (item) => ({ ...item, messages: [], unread: 0, removed: true, pinned: false, archived: false }));
    case "notify":
      return changeConversation(state, action.conversationId, (item) => ({ ...item, notify: action.level }));

    case "createGroup": {
      const group: GroupConversation = {
        ...action.info, id: action.stamp.id, kind: "group", owner: me, members: [me, ...action.members.filter((id) => id !== me)],
        messages: [event(action.stamp, { event: "created" }, 1)],
        unread: 0, pinned: false, archived: false, removed: false, notify: state.preferences.groupNotify,
      };
      return { ...state, conversations: [...state.conversations, group] };
    }
    case "editGroup":
      return changeGroup(state, action.groupId, (group) => ({ ...group, ...action.info, messages: [...group.messages, event(action.stamp, { event: "edited" })] }));
    case "addMembers":
      return changeGroup(state, action.groupId, (group) => {
        const added = action.members.filter((id) => !group.members.includes(id));
        return {
          ...group, members: [...group.members, ...added],
          messages: [...group.messages, ...added.map((member, index) => event(action.stamp, { event: "added", member }, index))],
        };
      });
    case "removeMember":
      return changeGroup(state, action.groupId, (group) =>
        action.member === group.owner || !group.members.includes(action.member)
          ? group
          : {
              ...group, members: group.members.filter((id) => id !== action.member),
              messages: [...group.messages, event(action.stamp, { event: "removed", member: action.member })],
            });
    case "acceptInvitation":
      return changeGroup(state, action.groupId, (group) => ({
        ...group, invitedBy: undefined, members: [...group.members, me], notify: state.preferences.groupNotify,
        messages: [...group.messages, event(action.stamp, { event: "joined" })],
      }));
    case "leaveGroup":
      return { ...state, conversations: state.conversations.filter(({ id }) => id !== action.groupId) };

    case "acceptRequest":
      return acceptRequest(state, action.member);
    case "declineRequest":
      return { ...state, requests: state.requests.filter(({ from }) => from !== action.member) };

    case "connect":
      if (connectionStatus(state, action.member) !== "none" || action.member === me || state.blocked.includes(action.member)) return state;
      return { ...state, outgoing: [{ member: action.member, sentAt: action.stamp.sentAt }, ...state.outgoing] };
    case "cancelConnection":
      return { ...state, outgoing: without(state.outgoing, action.member) };
    case "declineConnection":
      return { ...state, incoming: without(state.incoming, action.member) };
    case "acceptConnection":
      if (connectionStatus(state, action.member) !== "incoming") return state;
      return {
        ...state, incoming: without(state.incoming, action.member),
        connections: [{ member: action.member, since: action.stamp.sentAt }, ...state.connections],
      };
    case "removeConnection":
      return { ...state, connections: without(state.connections, action.member) };
    case "block":
      // Blocking ends everything that is open between two people.
      return {
        ...state,
        blocked: state.blocked.includes(action.member) ? state.blocked : [...state.blocked, action.member],
        connections: without(state.connections, action.member),
        incoming: without(state.incoming, action.member),
        outgoing: without(state.outgoing, action.member),
        requests: state.requests.filter(({ from }) => from !== action.member),
      };
    case "unblock":
      return { ...state, blocked: state.blocked.filter((id) => id !== action.member) };

    case "readNotifications":
      return { ...state, readNotifications: [...new Set([...state.readNotifications, ...action.ids])] };
    case "preferences":
      return { ...state, preferences: { ...state.preferences, ...action.change } };
    case "reset":
      return initialState;
  }
}

export function connectionStatus({ connections, incoming, outgoing }: CommunicationState, member: string) {
  if (connections.some((item) => item.member === member)) return "connected";
  if (incoming.some((item) => item.member === member)) return "incoming";
  return outgoing.some((item) => item.member === member) ? "outgoing" : "none";
}

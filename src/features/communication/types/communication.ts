import type { PhotoId } from "@/config/photos";

export const messageReactions = ["🙏", "❤️", "🙌", "😊", "😂", "👍"] as const;
export type MessageReaction = (typeof messageReactions)[number];

export type Attachment =
  | { kind: "photo"; photo: PhotoId }
  /** Chosen by the visitor. The address is a blob: one that works in this tab only. */
  | { kind: "photo"; url: string; name: string }
  | { kind: "file"; name: string; bytes: number };

type MessageBase = { id: string; author: string; sentAt: string };

export type TextMessage = MessageBase & {
  kind: "text";
  body: string;
  replyTo?: string;
  attachment?: Attachment;
  /** Who chose which reaction. Each person has one per message. */
  reactions: Partial<Record<MessageReaction, string[]>>;
  edited?: boolean;
  /** The text is gone; the place in the conversation stays. */
  deleted?: boolean;
};

/** Something that happened in a group, shown between the messages. */
export type EventMessage = MessageBase & {
  kind: "event";
  event: "created" | "added" | "removed" | "joined" | "edited";
  /** Who was added or removed. */
  member?: string;
};

export type Message = TextMessage | EventMessage;

export const notifyLevels = ["all", "mentions", "none"] as const;
/** "none" is a muted conversation. "mentions" is offered in groups only. */
export type NotifyLevel = (typeof notifyLevels)[number];

type ConversationBase = {
  id: string;
  messages: Message[];
  /** How many messages at the end have not been seen. */
  unread: number;
  /** The first message that was new when the conversation was last opened. */
  newFrom?: string;
  pinned: boolean;
  archived: boolean;
  /** Taken out of the inbox with its history. It returns with the next message. */
  removed: boolean;
  notify: NotifyLevel;
};

/** With one member. Its id is the member's id. */
export type DirectConversation = ConversationBase & { kind: "direct" };

export type GroupImage = { photo: PhotoId } | { url: string };

/** What someone fills in when they create or edit a group. */
export type GroupInfo = { name: string; description: string; image: GroupImage };

/** A private conversation between several members. It is not a public community page. */
export type GroupConversation = ConversationBase &
  GroupInfo & {
    kind: "group";
    /** The person who looks after the group, and may edit it and its members. */
    owner: string;
    members: string[];
    /** Set until the visitor accepts the invitation. */
    invitedBy?: string;
  };

export type Conversation = DirectConversation | GroupConversation;

/** A first message from someone the visitor is not connected with. */
export type MessageRequest = { from: string; sentAt: string; bodies: string[] };

export type Connection = { member: string; since: string };
export type IncomingConnection = { member: string; sentAt: string; note?: string };
export type OutgoingConnection = { member: string; sentAt: string };
export type ConnectionStatus = "none" | "incoming" | "outgoing" | "connected";

export const notificationKinds = [
  "message", "messageRequest", "connectionRequest", "connectionAccepted", "groupInvitation", "groupActivity",
] as const;
export type NotificationKind = (typeof notificationKinds)[number];

export type CommunicationNotification = {
  id: string;
  kind: NotificationKind;
  actor: string;
  groupId?: string;
  createdAt: string;
};

export const requestAudiences = ["everyone", "shared", "connections"] as const;
export type RequestAudience = (typeof requestAudiences)[number];

export type Preferences = {
  /** Who may send a message request. */
  requestsFrom: RequestAudience;
  /** For groups joined or created from now on. */
  groupNotify: NotifyLevel;
};

/** Who or what a report is about. */
export type ReportTarget = { kind: "member" | "message"; member: string } | { kind: "group"; groupId: string };

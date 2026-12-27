import { routes } from "@/config/routes";
import { memberHref } from "@/features/community/utils/posts";
import type { CommunicationNotification, NotificationKind } from "../types/communication";
import { conversationHref, isGroup, messageHref } from "./conversations";
import { connectionStatus, type CommunicationState } from "./reducer";

export const notificationFilters = ["all", "unread", "messages", "connections", "groups"] as const;
export type NotificationFilter = (typeof notificationFilters)[number];

const areas: Record<Exclude<NotificationFilter, "all" | "unread">, NotificationKind[]> = {
  messages: ["message", "messageRequest"],
  connections: ["connectionRequest", "connectionAccepted"],
  groups: ["groupInvitation", "groupActivity"],
};

export function filterNotifications(list: readonly CommunicationNotification[], filter: NotificationFilter, read: readonly string[]) {
  if (filter === "all") return [...list];
  if (filter === "unread") return list.filter(({ id }) => !read.includes(id));
  return list.filter(({ kind }) => areas[filter].includes(kind));
}

/** Where a notification leads. Once a request is answered, it leads to what came of it. */
export function notificationHref({ kind, actor, groupId }: CommunicationNotification, state: CommunicationState) {
  switch (kind) {
    case "message":
      return messageHref(actor);
    case "messageRequest":
      if (state.requests.some(({ from }) => from === actor)) return routes.messages.requests;
      return state.conversations.some(({ id }) => id === actor) ? messageHref(actor) : memberHref(actor);
    case "connectionRequest":
      return connectionStatus(state, actor) === "incoming" ? routes.connections.requests : memberHref(actor);
    case "connectionAccepted":
      return memberHref(actor);
    case "groupInvitation":
    case "groupActivity":
      return state.conversations.filter(isGroup).some(({ id }) => id === groupId)
        ? conversationHref({ id: groupId!, kind: "group" })
        : routes.messages.groups;
  }
}

"use client";

import type { NavCounts } from "@/components/layout/nav-count";
import { demoNotifications } from "../data/demo-notifications";
import { countUnread } from "../utils/conversations";
import { useCommunication } from "./use-communication";

export function useNavCounts(): NavCounts {
  const state = useCommunication();
  return {
    messages: countUnread(state),
    groups: state.conversations.filter((item) => item.kind === "group" && item.invitedBy).length,
    messageRequests: state.requests.length,
    connections: state.incoming.length,
    notifications: demoNotifications.filter(({ id, actor }) => !state.readNotifications.includes(id) && !state.blocked.includes(actor)).length,
  };
}

import type { CommunicationNotification } from "../types/communication";

/* DEMONSTRATION DATA. */

export const demoNotifications: CommunicationNotification[] = [
  { id: "c1", kind: "message", actor: "miriam_okafor", createdAt: "2026-12-27T11:39:00Z" },
  { id: "c2", kind: "groupActivity", actor: "samuel_tesfaye", groupId: "bible-study", createdAt: "2026-12-27T11:05:00Z" },
  { id: "c3", kind: "connectionRequest", actor: "priya_thomas", createdAt: "2026-12-27T09:50:00Z" },
  { id: "c4", kind: "groupInvitation", actor: "mateus_ribeiro", groupId: "global-missions", createdAt: "2026-12-27T08:00:00Z" },
  { id: "c5", kind: "messageRequest", actor: "ana_beltran", createdAt: "2026-12-27T07:25:00Z" },
  { id: "c6", kind: "messageRequest", actor: "claire_dubois", createdAt: "2026-12-26T15:10:00Z" },
  { id: "c7", kind: "connectionAccepted", actor: "lukas_brandt", createdAt: "2026-12-25T18:20:00Z" },
  { id: "c8", kind: "connectionAccepted", actor: "daniel_mensah", createdAt: "2026-12-22T16:50:00Z" },
];

/** Seen before the demonstration began. */
export const initiallyReadNotifications = ["c6", "c7", "c8"];

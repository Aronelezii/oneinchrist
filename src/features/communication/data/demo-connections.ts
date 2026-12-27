import type { Connection, IncomingConnection, MessageRequest, OutgoingConnection } from "../types/communication";

/* DEMONSTRATION DATA, seen from the demonstration profile. */

export const demoConnections: Connection[] = [
  { member: "lukas_brandt", since: "2026-12-25T18:20:00Z" },
  { member: "daniel_mensah", since: "2026-12-22T16:50:00Z" },
  { member: "grace_kim", since: "2026-10-03T08:00:00Z" },
  { member: "miriam_okafor", since: "2026-08-14T19:30:00Z" },
  { member: "samuel_tesfaye", since: "2026-06-02T06:45:00Z" },
];

export const demoIncomingConnections: IncomingConnection[] = [
  { member: "priya_thomas", sentAt: "2026-12-27T09:50:00Z", note: "We're in three groups together. It felt strange not to be connected!" },
  { member: "mateus_ribeiro", sentAt: "2026-12-26T14:20:00Z" },
];

export const demoOutgoingConnections: OutgoingConnection[] = [{ member: "sina_faleolo", sentAt: "2026-12-26T21:00:00Z" }];

export const demoMessageRequests: MessageRequest[] = [
  { from: "ana_beltran", sentAt: "2026-12-27T07:25:00Z", bodies: ["Hi Elira! Thank you for praying the other night.", "Our repair team is looking for someone to help welcome new volunteers online. I thought of you. No pressure at all."] },
  { from: "claire_dubois", sentAt: "2026-12-26T15:10:00Z", bodies: ["Bonjour Elira. What you wrote about Ruth stayed with me. May I ask how you came to read the Bible with a group?"] },
  { from: "mateus_ribeiro", sentAt: "2026-12-24T12:00:00Z", bodies: ["Hello! Samuel said you know how to make people feel at home. Our food pantry could use that kind of advice."] },
];

/** Shown as online. Nothing is measured: nobody here is real. */
export const demoOnline: readonly string[] = ["miriam_okafor", "lukas_brandt", "samuel_tesfaye", "priya_thomas"];

import type { CommunityNotification, Post } from "../types/community";
import { demoMembers } from "./demo-members";
import { demoPosts } from "./demo-posts";
import { demoPrayerRequests } from "./demo-prayer-requests";
import { demoTestimonies } from "./demo-testimonies";

/**
 * "Now" for the demonstration. Dates are measured from this moment, so the demo
 * never looks abandoned and pages can be prerendered. Use the real time once
 * posts come from a server.
 */
export const demoNow = new Date("2026-12-27T12:00:00Z");

export const allDemoPosts: Post[] = [...demoPosts, ...demoTestimonies, ...demoPrayerRequests];

const membersById = new Map(demoMembers.map((member) => [member.id, member]));

export function getMember(id: string) {
  return membersById.get(id);
}

export const demoNotifications: CommunityNotification[] = [
  { id: "n1", kind: "praying", actor: "grace_kim", postId: "leading-a-team", createdAt: "2026-12-27T11:30:00Z" },
  { id: "n2", kind: "comment", actor: "lukas_brandt", postId: "learning-to-ask-for-help", createdAt: "2026-12-27T10:05:00Z" },
  { id: "n3", kind: "reply", actor: "daniel_mensah", postId: "football-and-psalms", createdAt: "2026-12-27T07:40:00Z" },
  { id: "n4", kind: "follow", actor: "sina_faleolo", createdAt: "2026-12-26T18:15:00Z" },
  { id: "n5", kind: "reaction", actor: "miriam_okafor", postId: "learning-to-ask-for-help", createdAt: "2026-12-26T09:20:00Z" },
  { id: "n6", kind: "comment", actor: "daniel_mensah", postId: "coffee-and-names", createdAt: "2026-12-25T19:02:00Z" },
];

/** Seen before the demonstration began. */
export const initiallyRead = ["n5", "n6"];

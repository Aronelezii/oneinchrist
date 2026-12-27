import type { Member } from "../types/community";

/** People not followed yet, those with the most shared interests first. */
export function suggestMembers(members: readonly Member[], viewer: Member, following: readonly string[]) {
  const shared = (member: Member) => member.interests.filter((topic) => viewer.interests.includes(topic)).length;
  return members.filter(({ id }) => id !== viewer.id && !following.includes(id)).sort((a, b) => shared(b) - shared(a));
}

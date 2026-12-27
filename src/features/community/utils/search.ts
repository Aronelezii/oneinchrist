import { getMember } from "../data";
import type { Member, Post } from "../types/community";
import { isGuarded } from "./posts";

/** Lowercase without accents, so "beltran" finds "Beltrán". */
export function normalize(text: string) {
  return text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

/** True when every word of the query appears somewhere in the fields. */
export function matches(query: string, fields: readonly (string | undefined)[]) {
  const text = normalize(fields.filter(Boolean).join(" "));
  return normalize(query).split(/\s+/).filter(Boolean).every((word) => text.includes(word));
}

export function postMatches(post: Post, query: string) {
  const author = post.author ? getMember(post.author)?.name : undefined;
  const title = "title" in post ? post.title : undefined;
  // A guarded request can be found by its title only, so search never leaks its text.
  if (isGuarded(post)) return matches(query, [title]);
  return matches(query, [title, author, post.body, post.kind === "verse" ? `${post.reference} ${post.reflection ?? ""}` : undefined]);
}

export function memberMatches(member: Member, query: string) {
  return matches(query, [member.name, member.id, member.bio]);
}

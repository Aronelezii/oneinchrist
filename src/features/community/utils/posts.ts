import { routes } from "@/config/routes";
import type { Comment, Post, PostKind, PrayerRequest, Reaction, Testimony } from "../types/community";

export type FeedTab = "forYou" | "following" | "latest" | "testimonies" | "prayer";
export const feedTabs: FeedTab[] = ["forYou", "following", "latest", "testimonies", "prayer"];

export const isTestimony = (post: Post): post is Testimony => post.kind === "testimony";
export const isPrayer = (post: Post): post is PrayerRequest => post.kind === "prayer";

export function postHref({ id, kind }: { id: string; kind: PostKind }) {
  const { testimonies, prayer, posts } = routes.community;
  return `${kind === "testimony" ? testimonies : kind === "prayer" ? prayer : posts}/${id}`;
}

export function memberHref(id: string) {
  return `${routes.community.members}/${id}`;
}

export function countComments(comments: readonly Comment[]): number {
  return comments.reduce((total, { replies }) => total + 1 + countComments(replies), 0);
}

export function countReactions(post: Post, mine?: Reaction) {
  if (isPrayer(post)) return 0;
  return Object.values(post.reactions).reduce((a, b) => a + b, 0) + (mine ? 1 : 0);
}

/** Requests whose text stays closed until someone chooses to open them. */
export function isGuarded(post: Post) {
  return isPrayer(post) && !post.local && (post.visibility === "community" || post.author === null);
}

export function byNewest(a: Post, b: Post) {
  return Date.parse(b.publishedAt) - Date.parse(a.publishedAt);
}

const byMostDiscussed = (a: Post, b: Post) => countComments(b.comments) - countComments(a.comments) || byNewest(a, b);

export type Viewer = { id: string; interests: readonly string[]; following: readonly string[] };

/**
 * "For You": newest first, with people you follow and topics you care about
 * moved up by some hours, and testimonies a little more. Popularity plays no part, on purpose.
 */
function forYouScore(post: Post, viewer: Viewer) {
  const hour = 3_600_000;
  let score = Date.parse(post.publishedAt);
  // What someone just wrote comes first, the newest on top.
  if (post.local) return score + 1000 * hour;
  if (post.author && viewer.following.includes(post.author)) score += 20 * hour;
  if (post.topics.some((topic) => viewer.interests.includes(topic))) score += 10 * hour;
  if (isTestimony(post)) score += 30 * hour;
  return score;
}

/** Keeps the order, but avoids two posts of the same kind in a row while there is a choice. */
function mixKinds(sorted: readonly Post[]) {
  const rest = [...sorted];
  const mixed: Post[] = [];
  while (rest.length > 0) {
    const last = mixed.at(-1);
    // What someone just wrote stays on top, whatever its kind.
    const next = rest[0].local ? 0 : rest.findIndex(({ kind }) => kind !== last?.kind);
    mixed.push(...rest.splice(Math.max(next, 0), 1));
  }
  return mixed;
}

export function selectFeed(posts: readonly Post[], tab: FeedTab, viewer: Viewer): Post[] {
  switch (tab) {
    case "forYou":
      return mixKinds([...posts].sort((a, b) => forYouScore(b, viewer) - forYouScore(a, viewer)));
    case "following":
      return posts.filter(({ author }) => author !== null && viewer.following.includes(author)).sort(byNewest);
    case "latest":
      return [...posts].sort(byNewest);
    case "testimonies":
      return posts.filter(isTestimony).sort(byNewest);
    case "prayer":
      return posts.filter(isPrayer).sort(byNewest);
  }
}

export type TestimonySort = "latest" | "discussed";
export type PrayerSort = "latest" | "fewest";

export function sortTestimonies(list: readonly Testimony[], sort: TestimonySort) {
  return [...list].sort(sort === "discussed" ? byMostDiscussed : byNewest);
}

export function sortPrayers(list: readonly PrayerRequest[], sort: PrayerSort) {
  return [...list].sort(sort === "fewest" ? (a, b) => a.praying - b.praying : byNewest);
}

/** The conversations with the most replies, leaving prayer requests out. */
export function trendingDiscussions(posts: readonly Post[], limit: number) {
  return posts.filter((post) => post.kind === "question" || post.kind === "general").sort(byMostDiscussed).slice(0, limit);
}

/** Community-only requests have no link to pass on. */
export function canShare(post: Post) {
  return !isPrayer(post) || post.visibility === "public";
}

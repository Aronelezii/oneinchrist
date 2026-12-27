import type { PhotoId } from "@/config/photos";

export const topics = ["bibleStudy", "prayer", "worship", "discipleship", "missions", "christianLiving", "fellowship"] as const;
export type Topic = (typeof topics)[number];

export const postKinds = ["general", "testimony", "prayer", "verse", "encouragement", "question"] as const;
export type PostKind = (typeof postKinds)[number];

export const reactions = ["like", "encourage", "love"] as const;
export type Reaction = (typeof reactions)[number];

export const testimonyCategories = [
  "comingToChrist", "faithAndTrust", "healingAndHope", "lifeTransformation", "prayerAnswered", "overcomingChallenges", "faithfulness",
] as const;
export type TestimonyCategory = (typeof testimonyCategories)[number];

export const prayerCategories = [
  "family", "health", "struggles", "growth", "relationships", "work", "church", "general",
] as const;
export type PrayerCategory = (typeof prayerCategories)[number];

export type Member = {
  /** Username, and the address of the profile. No dots: src/proxy.ts skips addresses with one. */
  id: string;
  name: string;
  bio: string;
  /** ISO 3166 country code; the name is shown in the reader's language. */
  country: string;
  interests: Topic[];
  /** A photo, or a colour behind the person's initials. */
  picture: { photo: PhotoId } | { tone: "forest" | "green" | "sage" };
  cover: PhotoId;
  followers: number;
  following: number;
};

export type Comment = {
  id: string;
  author: string;
  body: string;
  publishedAt: string;
  /** One level deep. */
  replies: Comment[];
};

export type PostImage = { photo: PhotoId } | { url: string; alt: string };

type PostBase = {
  id: string;
  publishedAt: string;
  body: string;
  topics: Topic[];
  image?: PostImage;
  comments: Comment[];
  /** Written by the visitor in this browser tab, not part of the demo data. */
  local?: boolean;
};

type Reactable = { author: string; reactions: Record<Reaction, number> };

export type StandardPost = PostBase & Reactable & { kind: "general" | "encouragement" };
export type QuestionPost = PostBase & Reactable & { kind: "question"; title: string };
/** The body is the quotation itself. */
export type VersePost = PostBase & Reactable & { kind: "verse"; reference: string; reflection?: string };
export type Testimony = PostBase & Reactable & { kind: "testimony"; title: string; category: TestimonyCategory; featured?: boolean };
export type PrayerRequest = PostBase & {
  kind: "prayer";
  /** null when the person asked not to be named. */
  author: string | null;
  title: string;
  category: PrayerCategory;
  visibility: "public" | "community";
  praying: number;
};

export type Post = StandardPost | QuestionPost | VersePost | Testimony | PrayerRequest;

export type CommunityNotification = {
  id: string;
  kind: "comment" | "reaction" | "follow" | "reply" | "praying";
  actor: string;
  /** Missing for "follow", which leads to the person's profile. */
  postId?: string;
  createdAt: string;
};

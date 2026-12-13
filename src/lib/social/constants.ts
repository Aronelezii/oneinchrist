import type {
  ModerationActionType,
  PostCategory,
  PostType,
  PostVisibility,
  ReportReason,
} from "@/lib/supabase/database.types";

/**
 * Social network constants shared by server and client code. Keep in sync
 * with the enums in supabase/migrations/20261214000100_social.sql (a unit
 * test checks this). Labels live in the `Social` translation namespace.
 */
export const postCategories = [
  "faith",
  "testimonies",
  "bible_verses",
  "encouragement",
  "prayer_encouragement",
  "bible_study",
  "worship",
  "christian_living",
  "evangelism",
  "questions",
] as const satisfies readonly PostCategory[];

/** Kinds of post offered in the composer. Images can be added to any kind. */
export const postKinds = ["text", "testimony", "bible_verse"] as const satisfies readonly PostType[];

export const postVisibilities = ["public", "followers", "private"] as const satisfies readonly PostVisibility[];

export const reportReasons = [
  "harassment",
  "hate",
  "spam",
  "impersonation",
  "sexual",
  "misinformation",
  "scam",
  "other",
] as const satisfies readonly ReportReason[];

export const moderationActions = [
  "dismiss_report",
  "hide_post",
  "remove_post",
  "restore_post",
  "hide_comment",
  "remove_comment",
  "restore_comment",
  "restrict_account",
  "lift_restriction",
] as const satisfies readonly ModerationActionType[];

/** Actions a member can appeal. */
export const appealableActions: readonly ModerationActionType[] = [
  "hide_post",
  "remove_post",
  "hide_comment",
  "remove_comment",
  "restrict_account",
];

export const socialLimits = {
  postMax: 3000,
  commentMax: 1000,
  verseReferenceMax: 80,
  altTextMax: 300,
  imagesPerPost: 4,
  /** Per image, after resizing in the browser. */
  imageMaxBytes: 3 * 1024 * 1024,
  imageTypes: ["image/jpeg", "image/png", "image/webp"] as const,
  /** Longest edge after resizing in the browser. */
  imageMaxEdge: 1600,
  reportDetailsMax: 1000,
  moderationReasonMax: 1000,
  appealMax: 1000,
  hashtagMax: 50,
  searchMax: 80,
  feedPageSize: 15,
  commentPageSize: 20,
  /** Signed image URLs stay valid this long (seconds). */
  signedUrlSeconds: 60 * 60,
} as const;

export const feedTabs = ["for_you", "following", "latest"] as const;
export type FeedTab = (typeof feedTabs)[number];

export const exploreTabs = ["popular", "recent", "testimonies", "bible_verses", "encouragement", "questions"] as const;
export type ExploreTab = (typeof exploreTabs)[number];

export const isPostCategory = (v: unknown): v is PostCategory =>
  typeof v === "string" && (postCategories as readonly string[]).includes(v);

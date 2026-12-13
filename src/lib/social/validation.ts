import { z } from "zod";
import { moderationActions, postCategories, postKinds, postVisibilities, reportReasons, socialLimits } from "./constants";

/**
 * Error keys in the `Social.errors` translation namespace. Server Actions
 * return these; the database's own `oic:*` errors are mapped to them too.
 */
export type SocialErrorKey =
  | "generic"
  | "notConfigured"
  | "signInRequired"
  | "profileRequired"
  | "rateLimited"
  | "duplicatePost"
  | "duplicateComment"
  | "restricted"
  | "notFound"
  | "forbidden"
  | "blocked"
  | "ownContent"
  | "replyDepth"
  | "emptyPost"
  | "postTooLong"
  | "commentEmpty"
  | "commentTooLong"
  | "verseRequired"
  | "verseTooLong"
  | "categoryRequired"
  | "visibilityInvalid"
  | "kindInvalid"
  | "tooManyImages"
  | "imageTooLarge"
  | "imageType"
  | "uploadFailed"
  | "altTooLong"
  | "reasonRequired"
  | "detailsTooLong"
  | "appealEmpty"
  | "appealTooLong"
  | "alreadyReported"
  | "alreadyAppealed"
  | "independentReview";

const key = (k: SocialErrorKey) => ({ error: k });

const uuid = z.uuid(key("notFound"));

/** Normalize line endings and trim; keep the user's text otherwise as typed. */
const text = (s: string) => s.replace(/\r\n?/g, "\n").trim();

export const postSchema = z
  .object({
    content: z.string().transform(text).pipe(z.string().max(socialLimits.postMax, key("postTooLong"))),
    category: z.enum(postCategories, key("categoryRequired")),
    kind: z.enum(postKinds, key("kindInvalid")),
    visibility: z.enum(postVisibilities, key("visibilityInvalid")),
    verseReference: z
      .string()
      .transform(text)
      .pipe(z.string().max(socialLimits.verseReferenceMax, key("verseTooLong")))
      .optional()
      .default(""),
    imageCount: z.number().int().min(0).max(socialLimits.imagesPerPost, key("tooManyImages")).default(0),
  })
  .superRefine((value, ctx) => {
    if (value.kind === "bible_verse" && value.verseReference === "") {
      ctx.addIssue({ code: "custom", path: ["verseReference"], message: "verseRequired" });
    }
    if (value.content === "" && value.imageCount === 0) {
      ctx.addIssue({ code: "custom", path: ["content"], message: "emptyPost" });
    }
  });

export type PostInput = z.infer<typeof postSchema>;

export const postEditSchema = z
  .object({
    postId: uuid,
    content: z.string().transform(text).pipe(z.string().max(socialLimits.postMax, key("postTooLong"))),
    category: z.enum(postCategories, key("categoryRequired")),
    kind: z.enum(postKinds, key("kindInvalid")),
    visibility: z.enum(postVisibilities, key("visibilityInvalid")),
    verseReference: z
      .string()
      .transform(text)
      .pipe(z.string().max(socialLimits.verseReferenceMax, key("verseTooLong")))
      .optional()
      .default(""),
    hasImages: z.boolean().default(false),
  })
  .superRefine((value, ctx) => {
    if (value.kind === "bible_verse" && value.verseReference === "") {
      ctx.addIssue({ code: "custom", path: ["verseReference"], message: "verseRequired" });
    }
    if (value.content === "" && !value.hasImages) {
      ctx.addIssue({ code: "custom", path: ["content"], message: "emptyPost" });
    }
  });

export const altTextSchema = z
  .string()
  .transform(text)
  .pipe(z.string().max(socialLimits.altTextMax, key("altTooLong")));

export const commentSchema = z.object({
  postId: uuid,
  parentId: uuid.nullable().default(null),
  content: z
    .string()
    .transform(text)
    .pipe(z.string().min(1, key("commentEmpty")).max(socialLimits.commentMax, key("commentTooLong"))),
});

export const commentEditSchema = z.object({
  commentId: uuid,
  content: z
    .string()
    .transform(text)
    .pipe(z.string().min(1, key("commentEmpty")).max(socialLimits.commentMax, key("commentTooLong"))),
});

export const reportSchema = z.object({
  targetType: z.enum(["post", "comment", "profile"], key("notFound")),
  targetId: uuid,
  reason: z.enum(reportReasons, key("reasonRequired")),
  details: z
    .string()
    .transform(text)
    .pipe(z.string().max(socialLimits.reportDetailsMax, key("detailsTooLong")))
    .optional()
    .default(""),
});

export const moderationSchema = z
  .object({
    targetType: z.enum(["post", "comment", "profile"], key("notFound")),
    targetId: uuid,
    action: z.enum(moderationActions, key("forbidden")),
    reason: z
      .string()
      .transform(text)
      .pipe(z.string().max(socialLimits.moderationReasonMax, key("detailsTooLong")))
      .optional()
      .default(""),
    reportId: uuid.nullable().default(null),
    restrictDays: z.coerce.number().int().min(1).max(365).default(7),
  })
  .superRefine((value, ctx) => {
    if (value.action !== "dismiss_report" && value.reason === "") {
      ctx.addIssue({ code: "custom", path: ["reason"], message: "reasonRequired" });
    }
  });

export const appealSchema = z.object({
  actionId: uuid,
  message: z
    .string()
    .transform(text)
    .pipe(z.string().min(1, key("appealEmpty")).max(socialLimits.appealMax, key("appealTooLong"))),
});

export const appealReviewSchema = z.object({
  appealId: uuid,
  reverse: z.boolean(),
  note: z
    .string()
    .transform(text)
    .pipe(z.string().max(socialLimits.moderationReasonMax, key("detailsTooLong")))
    .optional()
    .default(""),
});

/** A hashtag from a URL: letters, numbers and underscores, 1–50 characters. */
export function normalizeHashtag(value: string): string | null {
  const tag = decodeURIComponentSafe(value).replace(/^#/, "").normalize("NFC").toLowerCase();
  return /^[\p{L}\p{N}_]{1,50}$/u.test(tag) ? tag : null;
}

export function normalizeSearch(value: unknown): string {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u001f]/g, " ").trim().slice(0, socialLimits.searchMax);
}

function decodeURIComponentSafe(value: string) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

/** First error key from a Zod error. */
export function firstError(error: z.ZodError): SocialErrorKey {
  return (error.issues[0]?.message as SocialErrorKey) ?? "generic";
}

/** Error keys per field from a Zod error. */
export function fieldErrors(error: z.ZodError): Record<string, SocialErrorKey> {
  const result: Record<string, SocialErrorKey> = {};
  for (const issue of error.issues) {
    const field = String(issue.path[0] ?? "form");
    if (!result[field]) result[field] = issue.message as SocialErrorKey;
  }
  return result;
}

/** Map a database error (from RLS, constraints or `oic:*` exceptions) to a key. */
export function dbErrorKey(error: { code?: string; message?: string } | null | undefined): SocialErrorKey {
  if (!error) return "generic";
  const message = error.message ?? "";
  const match = message.match(/oic:([a-z_]+)/);
  if (match) {
    const map: Record<string, SocialErrorKey> = {
      rate_limited: "rateLimited",
      duplicate_post: "duplicatePost",
      duplicate_comment: "duplicateComment",
      not_found: "notFound",
      forbidden: "forbidden",
      own_content: "ownContent",
      reply_depth: "replyDepth",
      invalid_parent: "notFound",
      blocked: "blocked",
      too_many_images: "tooManyImages",
      reason_required: "reasonRequired",
      invalid_action: "forbidden",
      independent_review: "independentReview",
    };
    return map[match[1]] ?? "generic";
  }
  if (error.code === "42501") return "forbidden";
  if (error.code === "23505") return "alreadyReported";
  return "generic";
}

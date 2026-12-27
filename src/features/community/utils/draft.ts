import { currentMemberId } from "../data/demo-members";
import type { Post, PostImage, PostKind, PrayerCategory, TestimonyCategory } from "../types/community";

export type Draft = {
  kind: PostKind;
  title: string;
  body: string;
  reference: string;
  testimonyCategory: TestimonyCategory;
  prayerCategory: PrayerCategory;
  visibility: "public" | "community";
  anonymous: boolean;
  image?: { url: string; name: string; alt: string };
};

export const emptyDraft: Draft = {
  kind: "general", title: "", body: "", reference: "", testimonyCategory: "faithfulness", prayerCategory: "general", visibility: "public", anonymous: false,
};

export const titleLimit = 100;
export const commentLimit = 500;
export const imageLimitMb = 8;

export const bodyLimit: Record<PostKind, number> = {
  general: 1000, encouragement: 500, question: 1000, verse: 600, prayer: 1000, testimony: 5000,
};

export const hasTitle = (kind: PostKind) => kind === "testimony" || kind === "prayer" || kind === "question";

export type DraftError = "titleRequired" | "titleLong" | "bodyRequired" | "bodyLong" | "bodyShort" | "referenceRequired";
export type DraftField = "title" | "body" | "reference";
export const draftFields: DraftField[] = ["title", "body", "reference"];

export function validateDraft(draft: Draft): Partial<Record<DraftField, DraftError>> {
  const errors: Partial<Record<DraftField, DraftError>> = {};
  const body = draft.body.trim();
  if (hasTitle(draft.kind)) {
    if (!draft.title.trim()) errors.title = "titleRequired";
    else if (draft.title.trim().length > titleLimit) errors.title = "titleLong";
  }
  if (!body) errors.body = "bodyRequired";
  else if (body.length > bodyLimit[draft.kind]) errors.body = "bodyLong";
  else if (draft.kind === "testimony" && body.length < 80) errors.body = "bodyShort";
  if (draft.kind === "verse" && !draft.reference.trim()) errors.reference = "referenceRequired";
  return errors;
}

export type ImageError = "imageType" | "imageSize";

export function validateImage(file: { type: string; size: number }): ImageError | undefined {
  if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.type)) return "imageType";
  if (file.size > imageLimitMb * 1024 * 1024) return "imageSize";
}

/** Turns a valid draft into a post by the demonstration profile. */
export function draftToPost(draft: Draft, id: string, publishedAt: string): Post {
  const image: PostImage | undefined = draft.image && { url: draft.image.url, alt: draft.image.alt.trim() };
  const base = { id, publishedAt, body: draft.body.trim(), comments: [], local: true, image };
  const byMe = { author: currentMemberId, reactions: { like: 0, encourage: 0, love: 0 } };
  const title = draft.title.trim();
  switch (draft.kind) {
    case "testimony":
      return { ...base, ...byMe, kind: "testimony", title, category: draft.testimonyCategory, topics: ["christianLiving"] };
    case "prayer":
      // Prayer requests carry no photo: it could identify someone who asked not to be named.
      return {
        ...base, image: undefined, kind: "prayer", author: draft.anonymous ? null : currentMemberId, title,
        category: draft.prayerCategory, visibility: draft.visibility, praying: 0, topics: ["prayer"],
      };
    case "verse":
      return { ...base, ...byMe, image: undefined, kind: "verse", reference: draft.reference.trim(), topics: ["bibleStudy"] };
    case "question":
      return { ...base, ...byMe, kind: "question", title, topics: ["christianLiving"] };
    default:
      return { ...base, ...byMe, kind: draft.kind, topics: ["fellowship"] };
  }
}

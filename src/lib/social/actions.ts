"use server";

import { refresh } from "next/cache";
import { sniffImageType } from "@/lib/account/avatar";
import { rateLimit } from "@/lib/auth/rate-limit";
import { getAccount, getSessionUser, type Account } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { socialLimits } from "./constants";
import {
  getComments,
  getFeedPage,
  getNotifications,
  isUuid,
  POST_MEDIA_BUCKET,
  type CommentPage,
} from "./queries";
import type { ActionResult, CommentView, FeedPage, FeedRequest } from "./types";
import {
  altTextSchema,
  appealReviewSchema,
  appealSchema,
  commentEditSchema,
  commentSchema,
  dbErrorKey,
  fieldErrors,
  firstError,
  moderationSchema,
  normalizeHashtag,
  normalizeSearch,
  postEditSchema,
  postSchema,
  reportSchema,
  type SocialErrorKey,
} from "./validation";
import { avatarUrl } from "@/lib/supabase/env";
import { isPostCategory } from "./constants";

/**
 * Write side of the social network. Every action:
 *   1. reads the session on the server (never trusts an id from the browser
 *      for "who am I"),
 *   2. validates input with Zod,
 *   3. writes through the user's own Supabase client, so RLS, column grants,
 *      triggers and database rate limits apply.
 */

const fail = (error: SocialErrorKey) => ({ ok: false as const, error });

/** Signed-in member with a username, who is not restricted. */
async function requireMember(
  options: { allowRestricted?: boolean } = {},
): Promise<{ error: SocialErrorKey } | { account: Account }> {
  if (!isSupabaseConfigured()) return { error: "notConfigured" };
  const account = await getAccount();
  if (!account) return { error: "signInRequired" };
  if (!account.profile.username) return { error: "profileRequired" };
  const restricted = account.profile.restricted_until;
  if (!options.allowRestricted && restricted && Date.parse(restricted) > Date.now()) {
    return { error: "restricted" };
  }
  return { account };
}

/** Per-instance burst limit on top of the database's own limits. */
async function burst(action: string, limit: number, windowMs = 60_000) {
  return (await rateLimit(`social:${action}`, { limit, windowMs })).ok;
}

// =============================================================================
// Posts
// =============================================================================
const extensionFor = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" } as const;

type CheckedImage = { bytes: Uint8Array; type: keyof typeof extensionFor; alt: string | null; width: number | null; height: number | null };

function readDimension(value: FormDataEntryValue | null) {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 && n <= 10_000 ? n : null;
}

async function checkImages(formData: FormData): Promise<{ images: CheckedImage[] } | { error: SocialErrorKey }> {
  const files = formData.getAll("images").filter((f): f is File => f instanceof File && f.size > 0);
  if (files.length > socialLimits.imagesPerPost) return { error: "tooManyImages" };
  const alts = formData.getAll("imageAlt").map(String);
  const widths = formData.getAll("imageWidth");
  const heights = formData.getAll("imageHeight");
  const images: CheckedImage[] = [];
  for (const [i, file] of files.entries()) {
    if (file.size > socialLimits.imageMaxBytes) return { error: "imageTooLarge" };
    const bytes = new Uint8Array(await file.arrayBuffer());
    // Trust the file's bytes, not its name or declared type.
    const type = sniffImageType(bytes.subarray(0, 16));
    if (!type) return { error: "imageType" };
    const alt = altTextSchema.safeParse(alts[i] ?? "");
    if (!alt.success) return { error: "altTooLong" };
    images.push({
      bytes,
      type,
      alt: alt.data || null,
      width: readDimension(widths[i] ?? null),
      height: readDimension(heights[i] ?? null),
    });
  }
  return { images };
}

export type CreatePostResult =
  | { ok: true; postId: string }
  | { ok: false; error: SocialErrorKey; fieldErrors?: Record<string, SocialErrorKey> };

export async function createPostAction(formData: FormData): Promise<CreatePostResult> {
  const member = await requireMember();
  if ("error" in member) return fail(member.error);
  if (!(await burst("post", 5))) return fail("rateLimited");

  const checked = await checkImages(formData);
  if ("error" in checked) return { ok: false, error: checked.error, fieldErrors: { images: checked.error } };

  const parsed = postSchema.safeParse({
    content: String(formData.get("content") ?? ""),
    category: formData.get("category"),
    kind: formData.get("kind"),
    visibility: formData.get("visibility"),
    verseReference: String(formData.get("verseReference") ?? ""),
    imageCount: checked.images.length,
  });
  if (!parsed.success) {
    return { ok: false, error: firstError(parsed.error), fieldErrors: fieldErrors(parsed.error) };
  }

  const { content, category, kind, visibility, verseReference } = parsed.data;
  const userId = member.account.user.id;
  const supabase = await createClient();
  const { data: post, error } = await supabase
    .from("posts")
    .insert({
      user_id: userId,
      content,
      category,
      // A plain post with photos is an image post.
      post_type: kind === "text" && checked.images.length > 0 ? "image" : kind,
      visibility,
      verse_reference: kind === "bible_verse" ? verseReference : verseReference || null,
    })
    .select("id")
    .single();
  if (error || !post) return fail(error?.code === "42501" ? "restricted" : dbErrorKey(error));

  // Upload photos into <user>/<post>/; on any failure remove the post again.
  const uploaded: string[] = [];
  for (const [position, image] of checked.images.entries()) {
    const path = `${userId}/${post.id}/${crypto.randomUUID().replaceAll("-", "")}.${extensionFor[image.type]}`;
    const upload = await supabase.storage.from(POST_MEDIA_BUCKET).upload(path, image.bytes, {
      contentType: image.type,
      cacheControl: "3600",
      upsert: false,
    });
    const row = upload.error
      ? upload
      : await supabase.from("post_media").insert({
          post_id: post.id,
          user_id: userId,
          storage_path: path,
          media_type: image.type,
          alt_text: image.alt,
          width: image.width,
          height: image.height,
          position,
        });
    if (!upload.error) uploaded.push(path);
    if (row.error) {
      if (uploaded.length) await supabase.storage.from(POST_MEDIA_BUCKET).remove(uploaded);
      await supabase.from("posts").delete().eq("id", post.id);
      return fail("uploadFailed");
    }
  }

  return { ok: true, postId: post.id };
}

export async function updatePostAction(formData: FormData): Promise<CreatePostResult> {
  const member = await requireMember();
  if ("error" in member) return fail(member.error);
  if (!(await burst("post-edit", 20))) return fail("rateLimited");

  const postId = String(formData.get("postId") ?? "");
  if (!isUuid(postId)) return fail("notFound");
  const supabase = await createClient();
  const { data: media } = await supabase
    .from("post_media")
    .select("id, storage_path")
    .eq("post_id", postId)
    .eq("user_id", member.account.user.id);
  const removePaths = new Set(formData.getAll("removeMedia").map(String));
  const remaining = (media ?? []).filter((m) => !removePaths.has(m.storage_path));

  const parsed = postEditSchema.safeParse({
    postId,
    content: String(formData.get("content") ?? ""),
    category: formData.get("category"),
    kind: formData.get("kind"),
    visibility: formData.get("visibility"),
    verseReference: String(formData.get("verseReference") ?? ""),
    hasImages: remaining.length > 0,
  });
  if (!parsed.success) return { ok: false, error: firstError(parsed.error), fieldErrors: fieldErrors(parsed.error) };

  const { content, category, kind, visibility, verseReference } = parsed.data;
  // RLS: only the author can update, and only while the post is published.
  const { data: updated, error } = await supabase
    .from("posts")
    .update({
      content,
      category,
      post_type: kind === "text" && remaining.length > 0 ? "image" : kind,
      visibility,
      verse_reference: verseReference || null,
    })
    .eq("id", postId)
    .eq("user_id", member.account.user.id)
    .select("id");
  if (error) return fail(dbErrorKey(error));
  if (!updated?.length) return fail("notFound");

  // Alt text edits for remaining photos.
  for (const item of remaining) {
    const alt = formData.get(`alt:${item.storage_path}`);
    if (alt === null) continue;
    const parsedAlt = altTextSchema.safeParse(String(alt));
    if (!parsedAlt.success) return fail("altTooLong");
    await supabase.from("post_media").update({ alt_text: parsedAlt.data || null }).eq("id", item.id);
  }

  const toRemove = (media ?? []).filter((m) => removePaths.has(m.storage_path));
  if (toRemove.length) {
    await supabase.from("post_media").delete().in("id", toRemove.map((m) => m.id));
    await supabase.storage.from(POST_MEDIA_BUCKET).remove(toRemove.map((m) => m.storage_path));
  }
  return { ok: true, postId };
}

export async function deletePostAction(postId: string): Promise<ActionResult> {
  const member = await requireMember({ allowRestricted: true });
  if ("error" in member) return fail(member.error);
  if (!isUuid(postId)) return fail("notFound");
  const supabase = await createClient();
  const userId = member.account.user.id;
  const { data: media } = await supabase.from("post_media").select("storage_path").eq("post_id", postId).eq("user_id", userId);
  const { data, error } = await supabase.from("posts").delete().eq("id", postId).eq("user_id", userId).select("id");
  if (error) return fail(dbErrorKey(error));
  if (!data?.length) return fail("notFound");
  const paths = (media ?? []).map((m) => m.storage_path);
  if (paths.length) await supabase.storage.from(POST_MEDIA_BUCKET).remove(paths);
  return { ok: true };
}

// =============================================================================
// Likes and bookmarks
// =============================================================================
export async function setLikeAction(postId: string, like: boolean): Promise<ActionResult<{ liked: boolean; likeCount: number }>> {
  const member = await requireMember({ allowRestricted: true });
  if ("error" in member) return fail(member.error);
  if (!isUuid(postId)) return fail("notFound");
  if (!(await burst("like", 120))) return fail("rateLimited");
  const supabase = await createClient();
  const userId = member.account.user.id;

  if (like) {
    const { error } = await supabase.from("likes").insert({ post_id: postId, user_id: userId });
    // 23505: already liked — the database keeps exactly one like.
    if (error && error.code !== "23505") return fail(error.code === "42501" ? "notFound" : dbErrorKey(error));
  } else {
    const { error } = await supabase.from("likes").delete().eq("post_id", postId).eq("user_id", userId);
    if (error) return fail(dbErrorKey(error));
  }
  const { data } = await supabase.from("posts").select("like_count").eq("id", postId).maybeSingle();
  return { ok: true, liked: like, likeCount: data?.like_count ?? 0 };
}

export async function setBookmarkAction(postId: string, save: boolean): Promise<ActionResult<{ saved: boolean }>> {
  const member = await requireMember({ allowRestricted: true });
  if ("error" in member) return fail(member.error);
  if (!isUuid(postId)) return fail("notFound");
  if (!(await burst("bookmark", 120))) return fail("rateLimited");
  const supabase = await createClient();
  const userId = member.account.user.id;
  if (save) {
    const { error } = await supabase.from("bookmarks").insert({ post_id: postId, user_id: userId });
    if (error && error.code !== "23505") return fail(error.code === "42501" ? "notFound" : dbErrorKey(error));
  } else {
    const { error } = await supabase.from("bookmarks").delete().eq("post_id", postId).eq("user_id", userId);
    if (error) return fail(dbErrorKey(error));
  }
  return { ok: true, saved: save };
}

// =============================================================================
// Comments
// =============================================================================
export async function addCommentAction(input: {
  postId: string;
  parentId?: string | null;
  content: string;
}): Promise<ActionResult<{ comment: CommentView }>> {
  const member = await requireMember();
  if ("error" in member) return fail(member.error);
  if (!(await burst("comment", 10))) return fail("rateLimited");
  const parsed = commentSchema.safeParse({ postId: input.postId, parentId: input.parentId ?? null, content: input.content });
  if (!parsed.success) return fail(firstError(parsed.error));

  const { account } = member;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("comments")
    .insert({
      post_id: parsed.data.postId,
      user_id: account.user.id,
      parent_comment_id: parsed.data.parentId,
      content: parsed.data.content,
    })
    .select("id, post_id, parent_comment_id, content, status, reply_count, created_at, edited_at")
    .single();
  if (error || !data) return fail(error?.code === "42501" ? "blocked" : dbErrorKey(error));

  return {
    ok: true,
    comment: {
      id: data.id,
      postId: data.post_id,
      parentId: data.parent_comment_id,
      author: {
        id: account.user.id,
        username: account.profile.username,
        name: account.profile.full_name,
        avatarUrl: avatarUrl(account.profile.avatar_path),
      },
      content: data.content,
      status: data.status,
      replyCount: data.reply_count,
      createdAt: data.created_at,
      editedAt: data.edited_at,
      isOwn: true,
    },
  };
}

export async function editCommentAction(input: { commentId: string; content: string }): Promise<ActionResult<{ content: string; editedAt: string | null }>> {
  const member = await requireMember();
  if ("error" in member) return fail(member.error);
  if (!(await burst("comment-edit", 20))) return fail("rateLimited");
  const parsed = commentEditSchema.safeParse(input);
  if (!parsed.success) return fail(firstError(parsed.error));
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("comments")
    .update({ content: parsed.data.content })
    .eq("id", parsed.data.commentId)
    .eq("user_id", member.account.user.id)
    .select("content, edited_at");
  if (error) return fail(dbErrorKey(error));
  if (!data?.length) return fail("notFound");
  return { ok: true, content: data[0].content, editedAt: data[0].edited_at };
}

export async function deleteCommentAction(commentId: string): Promise<ActionResult> {
  const member = await requireMember({ allowRestricted: true });
  if ("error" in member) return fail(member.error);
  if (!isUuid(commentId)) return fail("notFound");
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("comments")
    .delete()
    .eq("id", commentId)
    .eq("user_id", member.account.user.id)
    .select("id");
  if (error) return fail(dbErrorKey(error));
  if (!data?.length) return fail("notFound");
  return { ok: true };
}

// =============================================================================
// Follows, blocks, mutes
// =============================================================================
export async function setFollowAction(targetId: string, follow: boolean): Promise<ActionResult<{ following: boolean }>> {
  const member = await requireMember({ allowRestricted: true });
  if ("error" in member) return fail(member.error);
  if (!isUuid(targetId) || targetId === member.account.user.id) return fail("notFound");
  if (!(await burst("follow", 60))) return fail("rateLimited");
  const supabase = await createClient();
  const me = member.account.user.id;
  if (follow) {
    const { error } = await supabase.from("follows").insert({ follower_id: me, following_id: targetId });
    if (error && error.code !== "23505") return fail(error.code === "42501" ? "notFound" : dbErrorKey(error));
  } else {
    const { error } = await supabase.from("follows").delete().eq("follower_id", me).eq("following_id", targetId);
    if (error) return fail(dbErrorKey(error));
  }
  refresh();
  return { ok: true, following: follow };
}

/** Stop someone from following you (without blocking them). */
export async function removeFollowerAction(followerId: string): Promise<ActionResult> {
  const member = await requireMember({ allowRestricted: true });
  if ("error" in member) return fail(member.error);
  if (!isUuid(followerId)) return fail("notFound");
  const supabase = await createClient();
  const { error } = await supabase
    .from("follows")
    .delete()
    .eq("follower_id", followerId)
    .eq("following_id", member.account.user.id);
  if (error) return fail(dbErrorKey(error));
  refresh();
  return { ok: true };
}

export async function setBlockAction(targetId: string, block: boolean): Promise<ActionResult<{ blocked: boolean }>> {
  const member = await requireMember({ allowRestricted: true });
  if ("error" in member) return fail(member.error);
  if (!isUuid(targetId) || targetId === member.account.user.id) return fail("notFound");
  if (!(await burst("block", 30))) return fail("rateLimited");
  const supabase = await createClient();
  const me = member.account.user.id;
  if (block) {
    const { error } = await supabase.from("blocks").insert({ blocker_id: me, blocked_id: targetId });
    if (error && error.code !== "23505") return fail(dbErrorKey(error));
  } else {
    const { error } = await supabase.from("blocks").delete().eq("blocker_id", me).eq("blocked_id", targetId);
    if (error) return fail(dbErrorKey(error));
  }
  refresh();
  return { ok: true, blocked: block };
}

export async function setMuteAction(targetId: string, mute: boolean): Promise<ActionResult<{ muted: boolean }>> {
  const member = await requireMember({ allowRestricted: true });
  if ("error" in member) return fail(member.error);
  if (!isUuid(targetId) || targetId === member.account.user.id) return fail("notFound");
  if (!(await burst("mute", 30))) return fail("rateLimited");
  const supabase = await createClient();
  const me = member.account.user.id;
  if (mute) {
    const { error } = await supabase.from("mutes").insert({ muter_id: me, muted_id: targetId });
    if (error && error.code !== "23505") return fail(dbErrorKey(error));
  } else {
    const { error } = await supabase.from("mutes").delete().eq("muter_id", me).eq("muted_id", targetId);
    if (error) return fail(dbErrorKey(error));
  }
  refresh();
  return { ok: true, muted: mute };
}

// =============================================================================
// Reports and appeals
// =============================================================================
export async function reportAction(input: {
  targetType: string;
  targetId: string;
  reason: string;
  details?: string;
}): Promise<ActionResult> {
  const member = await requireMember({ allowRestricted: true });
  if ("error" in member) return fail(member.error);
  if (!(await burst("report", 10, 10 * 60_000))) return fail("rateLimited");
  const parsed = reportSchema.safeParse(input);
  if (!parsed.success) return fail(firstError(parsed.error));
  const supabase = await createClient();
  const { error } = await supabase.from("reports").insert({
    reporter_id: member.account.user.id,
    target_type: parsed.data.targetType,
    target_id: parsed.data.targetId,
    reason: parsed.data.reason,
    details: parsed.data.details || null,
  });
  if (error) return fail(error.code === "23505" ? "alreadyReported" : dbErrorKey(error));
  return { ok: true };
}

export async function appealAction(input: { actionId: string; message: string }): Promise<ActionResult> {
  const member = await requireMember({ allowRestricted: true });
  if ("error" in member) return fail(member.error);
  if (!(await burst("appeal", 5, 10 * 60_000))) return fail("rateLimited");
  const parsed = appealSchema.safeParse(input);
  if (!parsed.success) return fail(firstError(parsed.error));
  const supabase = await createClient();
  const { error } = await supabase.from("moderation_appeals").insert({
    action_id: parsed.data.actionId,
    user_id: member.account.user.id,
    message: parsed.data.message,
  });
  if (error) return fail(error.code === "23505" ? "alreadyAppealed" : error.code === "42501" ? "forbidden" : dbErrorKey(error));
  refresh();
  return { ok: true };
}

// =============================================================================
// Notifications
// =============================================================================
export async function markNotificationReadAction(id: string): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user) return fail("signInRequired");
  if (!isUuid(id)) return fail("notFound");
  const supabase = await createClient();
  const { error } = await supabase
    .from("notifications")
    .update({ is_read: true, read_at: new Date().toISOString() })
    .eq("id", id)
    .eq("user_id", user.id);
  if (error) return fail("generic");
  return { ok: true };
}

export async function markAllNotificationsReadAction(): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user) return fail("signInRequired");
  const supabase = await createClient();
  const { error } = await supabase
    .from("notifications")
    .update({ is_read: true, read_at: new Date().toISOString() })
    .eq("user_id", user.id)
    .eq("is_read", false);
  if (error) return fail("generic");
  refresh();
  return { ok: true };
}

// =============================================================================
// Moderation (roles are checked by the database function, not here)
// =============================================================================
export async function moderateAction(input: {
  targetType: string;
  targetId: string;
  action: string;
  reason?: string;
  reportId?: string | null;
  restrictDays?: number;
}): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user) return fail("signInRequired");
  const parsed = moderationSchema.safeParse(input);
  if (!parsed.success) return fail(firstError(parsed.error));
  const supabase = await createClient();
  const { error } = await supabase.rpc("moderate_content", {
    p_target_type: parsed.data.targetType,
    p_target_id: parsed.data.targetId,
    p_action: parsed.data.action,
    p_reason: parsed.data.reason || undefined,
    p_report_id: parsed.data.reportId ?? undefined,
    p_restrict_days: parsed.data.restrictDays,
  });
  if (error) return fail(dbErrorKey(error));
  refresh();
  return { ok: true };
}

export async function reviewAppealAction(input: { appealId: string; reverse: boolean; note?: string }): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user) return fail("signInRequired");
  const parsed = appealReviewSchema.safeParse(input);
  if (!parsed.success) return fail(firstError(parsed.error));
  const supabase = await createClient();
  const { error } = await supabase.rpc("review_appeal", {
    p_appeal_id: parsed.data.appealId,
    p_reverse: parsed.data.reverse,
    p_note: parsed.data.note || undefined,
  });
  if (error) return fail(dbErrorKey(error));
  refresh();
  return { ok: true };
}

// =============================================================================
// Pagination (reads; visibility is enforced by the database functions)
// =============================================================================
const feedNames = new Set(["for_you", "following", "latest", "explore", "author", "hashtag", "search", "popular", "bookmarks"]);

export async function loadFeedAction(request: FeedRequest, cursor: string | null): Promise<FeedPage> {
  if (!feedNames.has(request.feed) || typeof cursor !== "string") return { posts: [], nextCursor: null };
  return getFeedPage(
    {
      feed: request.feed,
      category: isPostCategory(request.category) ? request.category : null,
      author: typeof request.author === "string" ? request.author.slice(0, 40) : null,
      hashtag: typeof request.hashtag === "string" ? normalizeHashtag(request.hashtag) : null,
      query: normalizeSearch(request.query),
    },
    cursor,
  );
}

export async function loadCommentsAction(postId: string, parentId: string | null, cursor: string | null): Promise<CommentPage> {
  if (!isUuid(postId) || (parentId !== null && !isUuid(parentId))) return { comments: [], nextCursor: null };
  return getComments(postId, parentId, cursor);
}

export async function loadNotificationsAction(before: string | null) {
  const user = await getSessionUser();
  if (!user) return { items: [], nextCursor: null };
  return getNotifications(before);
}

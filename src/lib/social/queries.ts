import "server-only";
import { cache } from "react";
import { getSessionUser } from "@/lib/auth/session";
import type { CommentRow, FeedPostRow, PostCategory } from "@/lib/supabase/database.types";
import { avatarUrl, isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { socialLimits } from "./constants";
import type { CommentView, FeedPage, FeedRequest, PersonView, PostView } from "./types";

/**
 * Read side of the social network. Every query runs as the signed-in user (or
 * as an anonymous visitor) through security-definer database functions that
 * apply the visibility rules, so nothing here decides who may see what.
 */

export const POST_MEDIA_BUCKET = "post-media";

// -----------------------------------------------------------------------------
// Cursors: opaque strings so clients cannot depend on their shape.
// -----------------------------------------------------------------------------
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function encodeCursor(at: string, id: string) {
  return Buffer.from(`${at}|${id}`).toString("base64url");
}

export function decodeCursor(cursor: string | null | undefined): { at: string; id: string } | null {
  if (!cursor || cursor.length > 200) return null;
  try {
    const [at, id] = Buffer.from(cursor, "base64url").toString("utf8").split("|");
    if (!at || !id || !uuidPattern.test(id) || Number.isNaN(Date.parse(at))) return null;
    return { at, id };
  } catch {
    return null;
  }
}

// -----------------------------------------------------------------------------
// Mapping
// -----------------------------------------------------------------------------
/** Sign all image paths of a page of posts in one request. */
async function signMedia(paths: string[]): Promise<Map<string, string>> {
  const result = new Map<string, string>();
  if (paths.length === 0) return result;
  const supabase = await createClient();
  const { data } = await supabase.storage
    .from(POST_MEDIA_BUCKET)
    .createSignedUrls(paths, socialLimits.signedUrlSeconds);
  for (const item of data ?? []) {
    if (item.path && item.signedUrl && !item.error) result.set(item.path, item.signedUrl);
  }
  return result;
}

async function toPostViews(rows: FeedPostRow[]): Promise<PostView[]> {
  const signed = await signMedia(rows.flatMap((r) => (r.media ?? []).map((m) => m.path)));
  return rows.map((row) => ({
    id: row.id,
    author: {
      id: row.author_id,
      username: row.author_username,
      name: row.author_name,
      avatarUrl: avatarUrl(row.author_avatar_path),
    },
    content: row.content,
    category: row.category,
    kind: row.post_type,
    visibility: row.visibility,
    status: row.status,
    verseReference: row.verse_reference,
    likeCount: row.like_count,
    commentCount: row.comment_count,
    createdAt: row.created_at,
    editedAt: row.edited_at,
    likedByMe: row.liked_by_me,
    bookmarkedByMe: row.bookmarked_by_me,
    isOwn: row.is_own,
    media: (row.media ?? [])
      .map((m) => ({ path: m.path, url: signed.get(m.path) ?? null, alt: m.alt, width: m.width, height: m.height }))
      .filter((m): m is typeof m & { url: string } => m.url !== null),
  }));
}

function toCommentView(row: CommentRow): CommentView {
  return {
    id: row.id,
    postId: row.post_id,
    parentId: row.parent_comment_id,
    author: {
      id: row.author_id,
      username: row.author_username,
      name: row.author_name,
      avatarUrl: avatarUrl(row.author_avatar_path),
    },
    content: row.content,
    status: row.status,
    replyCount: row.reply_count,
    createdAt: row.created_at,
    editedAt: row.edited_at,
    isOwn: row.is_own,
  };
}

// -----------------------------------------------------------------------------
// Feeds and posts
// -----------------------------------------------------------------------------
const empty: FeedPage = { posts: [], nextCursor: null };

/** One page of a feed. `cursor` comes from the previous page's nextCursor. */
export async function getFeedPage(request: FeedRequest, cursor?: string | null): Promise<FeedPage> {
  if (!isSupabaseConfigured()) return { ...empty, unavailable: true };
  const limit = socialLimits.feedPageSize;
  const supabase = await createClient();

  if (request.feed === "popular") {
    const offset = cursor ? Math.min(Math.max(Number.parseInt(cursor, 10) || 0, 0), 500) : 0;
    const { data, error } = await supabase.rpc("get_feed", {
      p_feed: "popular",
      p_limit: limit,
      p_offset: offset,
      p_category: request.category ?? undefined,
    });
    if (error) return { ...empty, error: true };
    const rows = (data ?? []) as FeedPostRow[];
    return {
      posts: await toPostViews(rows),
      nextCursor: rows.length === limit && offset + limit < 500 ? String(offset + limit) : null,
    };
  }

  const position = decodeCursor(cursor);
  const { data, error } = await supabase.rpc("get_feed", {
    p_feed: request.feed,
    p_limit: limit,
    p_before_at: position?.at,
    p_before_id: position?.id,
    p_category: request.category ?? undefined,
    p_author: request.author ?? undefined,
    p_hashtag: request.hashtag ?? undefined,
    p_query: request.query ?? undefined,
  });
  if (error) return { ...empty, error: true };
  const rows = (data ?? []) as FeedPostRow[];
  // Rows the database left out (e.g. no longer visible) can make a page
  // shorter than the limit, so the cursor comes from the last row returned.
  const last = rows.at(-1);
  return {
    posts: await toPostViews(rows),
    nextCursor: rows.length === limit && last?.cursor_at ? encodeCursor(last.cursor_at, last.id) : null,
  };
}

/** A single post, or null when it doesn't exist or the viewer may not see it. */
export const getPost = cache(async (id: string): Promise<PostView | null> => {
  if (!isSupabaseConfigured() || !uuidPattern.test(id)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_feed", { p_feed: "single", p_post_id: id });
  if (error || !data?.length) return null;
  const [post] = await toPostViews(data as FeedPostRow[]);
  return post ?? null;
});

export const isUuid = (value: string) => uuidPattern.test(value);

// -----------------------------------------------------------------------------
// Comments
// -----------------------------------------------------------------------------
export type CommentPage = { comments: CommentView[]; nextCursor: string | null };

/**
 * Top-level comments, oldest first, each with its first replies; or, with
 * `parentId`, one comment's replies.
 */
export async function getComments(postId: string, parentId?: string | null, cursor?: string | null): Promise<CommentPage> {
  if (!isSupabaseConfigured() || !uuidPattern.test(postId)) return { comments: [], nextCursor: null };
  const position = decodeCursor(cursor);
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_comments", {
    p_post_id: postId,
    p_parent_id: parentId ?? undefined,
    p_after_at: position?.at,
    p_after_id: position?.id,
    p_limit: socialLimits.commentPageSize,
  });
  if (error || !data) return { comments: [], nextCursor: null };
  const rows = data as CommentRow[];
  const level = rows.filter((r) => (r.parent_comment_id ?? null) === (parentId ?? null));
  const last = level.at(-1);
  return {
    comments: rows.map(toCommentView),
    nextCursor: level.length === socialLimits.commentPageSize && last ? encodeCursor(last.created_at, last.id) : null,
  };
}

// -----------------------------------------------------------------------------
// Profiles and people
// -----------------------------------------------------------------------------
export const getProfileCard = cache(async (username: string) => {
  if (!isSupabaseConfigured()) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_profile_card", { p_username: username });
  if (error || !data?.length) return null;
  const row = data[0];
  return { ...row, avatarUrl: avatarUrl(row.avatar_path) };
});

export type ProfileCard = NonNullable<Awaited<ReturnType<typeof getProfileCard>>>;

export async function getFollowList(username: string, kind: "followers" | "following", before?: string | null) {
  if (!isSupabaseConfigured()) return { people: [] as PersonView[], nextCursor: null };
  const supabase = await createClient();
  const beforeAt = before && !Number.isNaN(Date.parse(before)) ? before : undefined;
  const { data } = await supabase.rpc("get_follow_list", {
    p_username: username,
    p_kind: kind,
    p_before_at: beforeAt,
    p_limit: 30,
  });
  const rows = data ?? [];
  return {
    people: rows.map((r) => toPerson(r)),
    nextCursor: rows.length === 30 ? (rows.at(-1)?.followed_at ?? null) : null,
  };
}

function toPerson(row: {
  id: string;
  username: string;
  full_name: string;
  avatar_path: string | null;
  viewer_follows: boolean;
  bio?: string | null;
}): PersonView {
  return {
    id: row.id,
    username: row.username,
    name: row.full_name,
    avatarUrl: avatarUrl(row.avatar_path),
    viewerFollows: row.viewer_follows,
    bio: row.bio ?? null,
  };
}

export async function searchPeople(query: string, limit = 20): Promise<PersonView[]> {
  if (!isSupabaseConfigured() || query.length < 2) return [];
  const supabase = await createClient();
  const { data } = await supabase.rpc("search_profiles", { p_query: query, p_limit: limit });
  return (data ?? []).map(toPerson);
}

export async function suggestPeople(limit = 5): Promise<PersonView[]> {
  if (!isSupabaseConfigured()) return [];
  const supabase = await createClient();
  const { data } = await supabase.rpc("suggest_profiles", { p_limit: limit });
  return (data ?? []).map(toPerson);
}

export async function searchHashtags(query: string, limit = 20) {
  if (!isSupabaseConfigured() || !query.replace(/^#/, "")) return [];
  const supabase = await createClient();
  const { data } = await supabase.rpc("search_hashtags", { p_query: query, p_limit: limit });
  return (data ?? []).map((h) => ({ name: h.name, postCount: Number(h.post_count) }));
}

export async function popularHashtags(days = 7, limit = 8) {
  if (!isSupabaseConfigured()) return [];
  const supabase = await createClient();
  const { data } = await supabase.rpc("popular_hashtags", { p_days: days, p_limit: limit });
  return (data ?? []).map((h) => ({ name: h.name, postCount: Number(h.post_count) }));
}

// -----------------------------------------------------------------------------
// Notifications
// -----------------------------------------------------------------------------
export async function getNotifications(before?: string | null) {
  if (!isSupabaseConfigured()) return { items: [], nextCursor: null };
  const supabase = await createClient();
  const beforeAt = before && !Number.isNaN(Date.parse(before)) ? before : undefined;
  const { data } = await supabase.rpc("get_notifications", { p_before_at: beforeAt, p_limit: 30 });
  const rows = data ?? [];
  return {
    items: rows.map((n) => ({
      id: n.id,
      type: n.type,
      title: n.title,
      body: n.body,
      link: n.link,
      isRead: n.is_read,
      createdAt: n.created_at,
      actor: n.actor_username
        ? { username: n.actor_username, name: n.actor_name ?? n.actor_username, avatarUrl: avatarUrl(n.actor_avatar_path) }
        : null,
      postId: n.post_id,
      postExcerpt: n.post_excerpt,
      commentId: n.comment_id,
      commentExcerpt: n.comment_excerpt,
      action: n.action,
      actionReason: n.action_reason,
    })),
    nextCursor: rows.length === 30 ? (rows.at(-1)?.created_at ?? null) : null,
  };
}

export type NotificationView = Awaited<ReturnType<typeof getNotifications>>["items"][number];

/** Number of unread notifications for the signed-in user (0 when signed out). */
export const getUnreadCount = cache(async (): Promise<number> => {
  const user = await getSessionUser();
  if (!user) return 0;
  const supabase = await createClient();
  const { count } = await supabase
    .from("notifications")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id)
    .eq("is_read", false);
  return count ?? 0;
});

// -----------------------------------------------------------------------------
// Safety
// -----------------------------------------------------------------------------
export async function getSafetyLists() {
  const supabase = await createClient();
  const { data } = await supabase.rpc("get_safety_lists");
  const rows = (data ?? []).map((r) => ({
    kind: r.kind,
    id: r.id,
    username: r.username,
    name: r.full_name,
    avatarUrl: avatarUrl(r.avatar_path),
    since: r.created_at,
  }));
  return { blocked: rows.filter((r) => r.kind === "blocked"), muted: rows.filter((r) => r.kind === "muted") };
}

export async function getMyModerationActions() {
  const supabase = await createClient();
  const { data } = await supabase.rpc("get_my_moderation_actions");
  return data ?? [];
}

// -----------------------------------------------------------------------------
// Moderation (the database refuses these for anyone but staff)
// -----------------------------------------------------------------------------
export async function getModerationQueue(status: "open" | "dismissed" | "actioned") {
  const supabase = await createClient();
  const [reports, history, appeals] = await Promise.all([
    supabase.rpc("moderation_reports", { p_status: status, p_limit: 100 }),
    supabase.rpc("moderation_history", { p_limit: 50 }),
    supabase.rpc("moderation_appeals_queue"),
  ]);
  if (reports.error) return null;
  const reportRows = reports.data ?? [];
  const signed = await signMedia(reportRows.flatMap((r) => (r.target_media ?? []).map((m) => m.path)));
  return {
    reports: reportRows.map((r) => ({
      ...r,
      open_reports_on_target: Number(r.open_reports_on_target),
      media: (r.target_media ?? []).flatMap((m) => {
        const url = signed.get(m.path);
        return url ? [{ url, alt: m.alt }] : [];
      }),
    })),
    history: history.data ?? [],
    appeals: appeals.data ?? [],
  };
}

export type ModerationQueue = NonNullable<Awaited<ReturnType<typeof getModerationQueue>>>;

/** Category from a query string, or null. */
export function categoryParam(value: unknown, allowed: readonly string[]): PostCategory | null {
  return typeof value === "string" && allowed.includes(value) ? (value as PostCategory) : null;
}

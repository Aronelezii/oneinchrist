import type { ContentStatus, PostCategory, PostType, PostVisibility } from "@/lib/supabase/database.types";

/** Shapes passed from server to client components. No emails, ever. */

export type AuthorView = {
  id: string;
  username: string | null;
  name: string;
  avatarUrl: string | null;
};

export type MediaView = {
  path: string;
  url: string;
  alt: string | null;
  width: number | null;
  height: number | null;
};

export type PostView = {
  id: string;
  author: AuthorView;
  content: string;
  category: PostCategory;
  kind: PostType;
  visibility: PostVisibility;
  status: ContentStatus;
  verseReference: string | null;
  likeCount: number;
  commentCount: number;
  createdAt: string;
  editedAt: string | null;
  likedByMe: boolean;
  bookmarkedByMe: boolean;
  isOwn: boolean;
  media: MediaView[];
};

export type CommentView = {
  id: string;
  postId: string;
  parentId: string | null;
  author: AuthorView;
  content: string;
  status: ContentStatus;
  replyCount: number;
  createdAt: string;
  editedAt: string | null;
  isOwn: boolean;
};

export type PersonView = {
  id: string;
  username: string;
  name: string;
  avatarUrl: string | null;
  viewerFollows: boolean;
  bio: string | null;
};

export type FeedName = "for_you" | "following" | "latest" | "explore" | "author" | "hashtag" | "search" | "popular" | "bookmarks";

export type FeedRequest = {
  feed: FeedName;
  category?: PostCategory | null;
  author?: string | null;
  hashtag?: string | null;
  query?: string | null;
};

export type FeedPage = {
  posts: PostView[];
  nextCursor: string | null;
  /** Supabase is not configured on this deployment. */
  unavailable?: boolean;
  /** The database could not be reached. */
  error?: boolean;
};

/** The signed-in member as the social UI needs them. */
export type Viewer = {
  id: string;
  username: string | null;
  name: string;
  avatarUrl: string | null;
  isStaff: boolean;
  restrictedUntil: string | null;
} | null;

export type ActionResult<T = object> = ({ ok: true } & T) | { ok: false; error: import("./validation").SocialErrorKey };

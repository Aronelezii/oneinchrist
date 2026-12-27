import { allDemoPosts, initiallyRead } from "../data";
import { currentMemberId, initialFollowing } from "../data/demo-members";
import type { Comment, Post, Reaction } from "../types/community";

/** Everything the visitor changes. It lives in memory and starts over on reload. */
export type CommunityState = {
  posts: Post[];
  /** One reaction per post, kept apart from the counts of everyone else. */
  reactions: Record<string, Reaction | undefined>;
  saved: string[];
  hidden: string[];
  following: string[];
  praying: string[];
  read: string[];
};

export const initialState: CommunityState = {
  posts: allDemoPosts, reactions: {}, saved: [], hidden: [], following: initialFollowing, praying: [], read: initiallyRead,
};

export type CommunityAction =
  | { type: "publish"; post: Post }
  | { type: "react"; postId: string; reaction: Reaction }
  | { type: "toggleSaved"; postId: string }
  | { type: "hide"; postId: string }
  | { type: "unhide"; postId: string }
  | { type: "restoreHidden" }
  | { type: "toggleFollow"; memberId: string }
  | { type: "pray"; postId: string }
  | { type: "comment"; postId: string; parentId?: string; comment: Comment }
  | { type: "read"; ids: string[] }
  | { type: "reset" };

const toggle = (list: string[], id: string) => (list.includes(id) ? list.filter((item) => item !== id) : [...list, id]);
const add = (list: string[], ids: string[]) => [...new Set([...list, ...ids])];

function addComment(post: Post, comment: Comment, parentId?: string): Post {
  if (!parentId) return { ...post, comments: [...post.comments, comment] };
  return {
    ...post,
    comments: post.comments.map((item) => (item.id === parentId ? { ...item, replies: [...item.replies, comment] } : item)),
  };
}

export function communityReducer(state: CommunityState, action: CommunityAction): CommunityState {
  switch (action.type) {
    case "publish":
      return { ...state, posts: [action.post, ...state.posts] };
    case "react": {
      // The same reaction again takes it back; a different one replaces it.
      const next = state.reactions[action.postId] === action.reaction ? undefined : action.reaction;
      return { ...state, reactions: { ...state.reactions, [action.postId]: next } };
    }
    case "toggleSaved":
      return { ...state, saved: toggle(state.saved, action.postId) };
    case "hide":
      return { ...state, hidden: add(state.hidden, [action.postId]) };
    case "unhide":
      return { ...state, hidden: state.hidden.filter((id) => id !== action.postId) };
    case "restoreHidden":
      return { ...state, hidden: [] };
    case "toggleFollow":
      return action.memberId === currentMemberId ? state : { ...state, following: toggle(state.following, action.memberId) };
    case "pray":
      // Counted once per person, however often it is pressed.
      return state.praying.includes(action.postId) ? state : { ...state, praying: [...state.praying, action.postId] };
    case "comment":
      return {
        ...state,
        posts: state.posts.map((post) => (post.id === action.postId ? addComment(post, action.comment, action.parentId) : post)),
      };
    case "read":
      return { ...state, read: add(state.read, action.ids) };
    case "reset":
      return initialState;
  }
}

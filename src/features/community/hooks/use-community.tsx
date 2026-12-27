"use client";

import { useTranslations } from "next-intl";
import { createContext, useContext, useMemo, useReducer, useRef, useState, type ReactNode } from "react";
import { useToast } from "@/components/ui/toast";
import { useRouter } from "@/i18n/navigation";
import { demoNow, getMember } from "../data";
import { currentMemberId } from "../data/demo-members";
import type { Post, PostKind, Reaction } from "../types/community";
import { draftToPost, type Draft } from "../utils/draft";
import { postHref } from "../utils/posts";
import { communityReducer, initialState, type CommunityState } from "../utils/reducer";

/** The dialog in front of the page. Only one is open at a time. */
export type Overlay = { type: "composer"; kind: PostKind } | { type: "share" | "report"; postId: string };

type Actions = {
  publish: (draft: Draft) => void;
  react: (postId: string, reaction: Reaction) => void;
  toggleSaved: (postId: string) => void;
  hide: (postId: string) => void;
  restoreHidden: () => void;
  toggleFollow: (memberId: string) => void;
  pray: (postId: string) => void;
  comment: (postId: string, body: string, parentId?: string) => void;
  markRead: (ids: string[]) => void;
  reset: () => void;
  /** Pass the button that was used, so focus can return to it. */
  open: (overlay: Overlay, from: HTMLElement | null) => void;
  close: () => void;
  /** Where focus goes when the open dialog closes. */
  returnFocus: () => HTMLElement | true;
};

const StateContext = createContext<CommunityState | null>(null);
const ActionsContext = createContext<Actions | null>(null);
const OverlayContext = createContext<Overlay | null>(null);

function required<T>(value: T | null): T {
  if (value === null) throw new Error("Community components must be inside CommunityProvider.");
  return value;
}

export const useCommunity = () => required(useContext(StateContext));
export const useCommunityActions = () => required(useContext(ActionsContext));
export const useOverlay = () => useContext(OverlayContext);

export const currentMember = getMember(currentMemberId)!;

/**
 * Holds the demonstration in memory for as long as the visitor stays in the
 * community. To connect a server, replace the actions; components only use these.
 */
export function CommunityProvider({ children }: { children: ReactNode }) {
  const t = useTranslations("CommunityApp");
  const [state, dispatch] = useReducer(communityReducer, initialState);
  const [overlay, setOverlay] = useState<Overlay | null>(null);
  const sequence = useRef(0);
  const opener = useRef<HTMLElement | null>(null);
  const { add, close: closeToast } = useToast();
  const router = useRouter();

  const actions = useMemo<Actions>(() => {
    // Local items count on from the demo's "now", so they sort as the newest.
    const stamp = () => {
      sequence.current += 1;
      return { id: `local-${sequence.current}`, publishedAt: new Date(demoNow.getTime() + sequence.current * 1000).toISOString() };
    };
    const notify = (title: string, action: { label: string; run: () => void }, description?: string) => {
      const id: string = add({
        title,
        description,
        actionProps: {
          children: action.label,
          onClick: () => {
            closeToast(id);
            action.run();
          },
        },
      });
    };
    return {
      publish(draft) {
        const { id, publishedAt } = stamp();
        const post: Post = draftToPost(draft, id, publishedAt);
        dispatch({ type: "publish", post });
        setOverlay(null);
        notify(t("composer.publishedTitle"), { label: t("composer.view"), run: () => router.push(postHref(post)) }, t("composer.publishedBody"));
      },
      react: (postId, reaction) => dispatch({ type: "react", postId, reaction }),
      toggleSaved: (postId) => dispatch({ type: "toggleSaved", postId }),
      hide(postId) {
        dispatch({ type: "hide", postId });
        notify(t("hidden.title"), { label: t("hidden.undo"), run: () => dispatch({ type: "unhide", postId }) });
      },
      restoreHidden: () => dispatch({ type: "restoreHidden" }),
      toggleFollow: (memberId) => dispatch({ type: "toggleFollow", memberId }),
      pray: (postId) => dispatch({ type: "pray", postId }),
      comment: (postId, body, parentId) =>
        dispatch({ type: "comment", postId, parentId, comment: { ...stamp(), author: currentMemberId, body, replies: [] } }),
      markRead: (ids) => dispatch({ type: "read", ids }),
      reset: () => dispatch({ type: "reset" }),
      open(next, from) {
        opener.current = from;
        setOverlay(next);
      },
      close: () => setOverlay(null),
      returnFocus: () => (opener.current?.isConnected ? opener.current : true),
    };
  }, [add, closeToast, router, t]);

  return (
    <ActionsContext value={actions}>
      <StateContext value={state}>
        <OverlayContext value={overlay}>{children}</OverlayContext>
      </StateContext>
    </ActionsContext>
  );
}

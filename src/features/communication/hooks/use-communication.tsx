"use client";

import { useTranslations } from "next-intl";
import { createContext, useContext, useMemo, useReducer, useRef, useState, type ReactNode } from "react";
import { routes } from "@/config/routes";
import { demoNow, getMember } from "@/features/community/data";
import { currentMemberId as me } from "@/features/community/data/demo-members";
import { useNotify } from "@/hooks/use-notify";
import { useRouter } from "@/i18n/navigation";
import type { Attachment, GroupInfo, MessageReaction, NotifyLevel, Preferences, ReportTarget } from "../types/communication";
import { conversationHref, messageHref } from "../utils/conversations";
import { communicationReducer, initialState, type CommunicationState, type Stamp } from "../utils/reducer";

/** A step that can't be undone, waiting for a yes. */
export type Confirmation =
  | { kind: "removeConversation"; conversationId: string; group: boolean }
  | { kind: "deleteMessage"; conversationId: string; messageId: string }
  | { kind: "leaveGroup"; groupId: string }
  | { kind: "removeMember"; groupId: string; member: string }
  | { kind: "block" | "removeConnection" | "declineRequest"; member: string }
  | { kind: "reset" };

/** The dialog in front of the page. Only one is open at a time. */
export type Overlay =
  | { type: "newConversation" | "createGroup" }
  | { type: "editGroup" | "addMembers"; groupId: string }
  | { type: "profile"; member: string }
  | { type: "report"; target: ReportTarget }
  | { type: "confirm"; step: Confirmation };

type Actions = {
  send: (conversationId: string, content: { body: string; replyTo?: string; attachment?: Attachment }) => void;
  edit: (conversationId: string, messageId: string, body: string) => void;
  react: (conversationId: string, messageId: string, reaction: MessageReaction) => void;
  markRead: (conversationId: string) => void;
  markUnread: (conversationId: string) => void;
  togglePin: (conversationId: string) => void;
  toggleArchive: (conversationId: string, archived: boolean) => void;
  setNotify: (conversationId: string, level: NotifyLevel) => void;
  createGroup: (info: GroupInfo, members: string[]) => void;
  editGroup: (groupId: string, info: GroupInfo) => void;
  addMembers: (groupId: string, members: string[]) => void;
  acceptInvitation: (groupId: string) => void;
  declineInvitation: (groupId: string) => void;
  acceptRequest: (member: string) => void;
  connect: (member: string) => void;
  cancelConnection: (member: string) => void;
  acceptConnection: (member: string) => void;
  declineConnection: (member: string) => void;
  unblock: (member: string) => void;
  readNotifications: (ids: string[]) => void;
  setPreferences: (change: Partial<Preferences>) => void;
  /** Carries out a confirmed step. */
  confirm: (step: Confirmation) => void;
  /** Pass the button that was used, so focus can return to it. Leave it out when one dialog leads to another. */
  open: (overlay: Overlay, from?: HTMLElement | null) => void;
  close: () => void;
  /** Where focus goes when the open dialog closes. */
  returnFocus: () => HTMLElement | true;
};

const StateContext = createContext<CommunicationState | null>(null);
const ActionsContext = createContext<Actions | null>(null);
const OverlayContext = createContext<Overlay | null>(null);

function required<T>(value: T | null): T {
  if (value === null) throw new Error("Communication components must be inside CommunicationProvider.");
  return value;
}

export const useCommunication = () => required(useContext(StateContext));
export const useCommunicationActions = () => required(useContext(ActionsContext));
export const useCommunicationOverlay = () => useContext(OverlayContext);

/**
 * Holds the demonstration in memory while the visitor moves between messages,
 * connections and the community. Nothing is sent. To connect a server, replace
 * the actions; components only use these.
 */
export function CommunicationProvider({ children }: { children: ReactNode }) {
  const t = useTranslations("Messaging.toasts");
  const [state, dispatch] = useReducer(communicationReducer, initialState);
  const [overlay, setOverlay] = useState<Overlay | null>(null);
  const sequence = useRef(0);
  const opener = useRef<HTMLElement | null>(null);
  const notify = useNotify();
  const router = useRouter();

  const actions = useMemo<Actions>(() => {
    // Local items count on from the demo's "now", so they sort as the newest.
    const stamp = (): Stamp => {
      sequence.current += 1;
      return { id: `local-${sequence.current}`, sentAt: new Date(demoNow.getTime() + sequence.current * 1000).toISOString() };
    };
    const name = (member: string) => getMember(member)?.name ?? "";
    /** Leaves a conversation that is no longer there to look at. */
    const leavePage = (href: string, to: string) => {
      if (window.location.pathname.endsWith(href)) router.push(to);
    };

    return {
      send: (conversationId, content) =>
        dispatch({ type: "send", conversationId, message: { ...stamp(), author: me, kind: "text", reactions: {}, ...content } }),
      edit: (conversationId, messageId, body) => dispatch({ type: "edit", conversationId, messageId, body }),
      react: (conversationId, messageId, reaction) => dispatch({ type: "react", conversationId, messageId, reaction }),
      markRead: (conversationId) => dispatch({ type: "read", conversationId }),
      markUnread: (conversationId) => dispatch({ type: "markUnread", conversationId }),
      togglePin: (conversationId) => dispatch({ type: "togglePin", conversationId }),
      toggleArchive(conversationId, archived) {
        const run = () => dispatch({ type: "toggleArchive", conversationId });
        run();
        notify(t(archived ? "unarchived" : "archived"), { action: { label: t("undo"), run } });
      },
      setNotify: (conversationId, level) => dispatch({ type: "notify", conversationId, level }),
      createGroup(info, members) {
        const group = stamp();
        dispatch({ type: "createGroup", info, members, stamp: group });
        setOverlay(null);
        router.push(conversationHref({ id: group.id, kind: "group" }));
        notify(t("groupCreated"), { description: t("demoOnly") });
      },
      editGroup(groupId, info) {
        dispatch({ type: "editGroup", groupId, info, stamp: stamp() });
        setOverlay(null);
      },
      addMembers(groupId, members) {
        dispatch({ type: "addMembers", groupId, members, stamp: stamp() });
        setOverlay(null);
      },
      acceptInvitation: (groupId) => dispatch({ type: "acceptInvitation", groupId, stamp: stamp() }),
      declineInvitation(groupId) {
        dispatch({ type: "leaveGroup", groupId });
        leavePage(conversationHref({ id: groupId, kind: "group" }), routes.messages.groups);
        notify(t("invitationDeclined"));
      },
      acceptRequest(member) {
        dispatch({ type: "acceptRequest", member });
        notify(t("requestAccepted", { name: name(member) }), { action: { label: t("open"), run: () => router.push(messageHref(member)) } });
      },
      connect(member) {
        dispatch({ type: "connect", member, stamp: stamp() });
        notify(t("connectionSent", { name: name(member) }), { description: t("demoOnly") });
      },
      cancelConnection: (member) => dispatch({ type: "cancelConnection", member }),
      acceptConnection(member) {
        dispatch({ type: "acceptConnection", member, stamp: stamp() });
        notify(t("connected", { name: name(member) }), { action: { label: t("message"), run: () => router.push(messageHref(member)) } });
      },
      declineConnection(member) {
        dispatch({ type: "declineConnection", member });
        notify(t("connectionDeclined", { name: name(member) }));
      },
      unblock(member) {
        dispatch({ type: "unblock", member });
        notify(t("unblocked", { name: name(member) }));
      },
      readNotifications: (ids) => dispatch({ type: "readNotifications", ids }),
      setPreferences: (change) => dispatch({ type: "preferences", change }),
      confirm(step) {
        setOverlay(null);
        switch (step.kind) {
          case "removeConversation":
            dispatch({ type: "removeConversation", conversationId: step.conversationId });
            leavePage(conversationHref({ id: step.conversationId, kind: step.group ? "group" : "direct" }), routes.messages.inbox);
            return notify(t("removed"));
          case "deleteMessage":
            return dispatch({ type: "deleteMessage", conversationId: step.conversationId, messageId: step.messageId });
          case "leaveGroup":
            dispatch({ type: "leaveGroup", groupId: step.groupId });
            leavePage(conversationHref({ id: step.groupId, kind: "group" }), routes.messages.groups);
            return notify(t("left"));
          case "removeMember":
            return dispatch({ type: "removeMember", groupId: step.groupId, member: step.member, stamp: stamp() });
          case "block":
            dispatch({ type: "block", member: step.member });
            return notify(t("blocked", { name: name(step.member) }), {
              action: { label: t("undo"), run: () => dispatch({ type: "unblock", member: step.member }) },
            });
          case "removeConnection":
            dispatch({ type: "removeConnection", member: step.member });
            return notify(t("connectionRemoved", { name: name(step.member) }));
          case "declineRequest":
            dispatch({ type: "declineRequest", member: step.member });
            return notify(t("requestDeclined", { name: name(step.member) }));
          case "reset":
            dispatch({ type: "reset" });
            return notify(t("reset"));
        }
      },
      open(next, from) {
        if (from !== undefined) opener.current = from;
        setOverlay(next);
      },
      close: () => setOverlay(null),
      returnFocus: () => (opener.current?.isConnected ? opener.current : true),
    };
  }, [notify, router, t]);

  return (
    <ActionsContext value={actions}>
      <StateContext value={state}>
        <OverlayContext value={overlay}>{children}</OverlayContext>
      </StateContext>
    </ActionsContext>
  );
}

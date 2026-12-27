import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { photos } from "@/config/photos";
import { routes } from "@/config/routes";
import { demoNow, getMember } from "@/features/community/data";
import { currentMemberId as me, demoMembers } from "@/features/community/data/demo-members";
import { demoConnections, demoIncomingConnections, demoMessageRequests, demoOnline, demoOutgoingConnections } from "@/features/communication/data/demo-connections";
import { demoConversations } from "@/features/communication/data/demo-conversations";
import { demoGroups } from "@/features/communication/data/demo-groups";
import { demoNotifications, initiallyReadNotifications } from "@/features/communication/data/demo-notifications";
import { notificationKinds, type TextMessage } from "@/features/communication/types/communication";
import {
  buildThread, countUnread, findConversation, isGroup, selectInbox, sharedMedia, suggestConnections,
} from "@/features/communication/utils/conversations";
import { filterNotifications, notificationHref } from "@/features/communication/utils/notifications";
import { communicationReducer, connectionStatus, initialState, type CommunicationAction, type CommunicationState } from "@/features/communication/utils/reducer";
import { searchCommunication, snippet } from "@/features/communication/utils/search";
import { groupNameLimit, validateAttachment, validateGroup } from "@/features/communication/utils/validate";
import { communicationNavigation } from "@/features/communication/navigation";

const stamp = { id: "local-1", sentAt: "2026-12-27T12:00:01.000Z" };
const run = (...actions: CommunicationAction[]) => actions.reduce(communicationReducer, initialState);
const get = (state: CommunicationState, id: string) => state.conversations.find((item) => item.id === id)!;
const group = (state: CommunicationState, id: string) => state.conversations.filter(isGroup).find((item) => item.id === id)!;
const text = (body: string, id = "local-1"): TextMessage => ({ id, author: me, sentAt: stamp.sentAt, kind: "text", body, reactions: {} });
const message = (state: CommunicationState, conversation: string, id: string) => get(state, conversation).messages.find((item) => item.id === id) as TextMessage;
const info = { name: "Friends", description: "", image: { photo: "cafe" } as const };

describe("communication demo data", () => {
  const all = [...demoConversations, ...demoGroups];
  it("has unique ids that are safe in an address", () => {
    for (const ids of [all.map(({ id }) => id), all.flatMap(({ messages }) => messages.map(({ id }) => id)), demoNotifications.map(({ id }) => id)]) {
      expect(new Set(ids).size).toBe(ids.length);
    }
    for (const { id } of all) expect(id).toMatch(/^[a-z0-9_-]+$/);
  });
  it("refers only to people, photos, messages and groups that exist", () => {
    for (const { id } of demoConversations) expect(getMember(id), id).toBeDefined();
    for (const conversation of all) {
      const people = isGroup(conversation) ? conversation.members : [conversation.id, me];
      for (const item of conversation.messages) {
        expect(people, item.id).toContain(item.author);
        if (item.kind !== "text") continue;
        if (item.replyTo) expect(conversation.messages.some(({ id }) => id === item.replyTo), item.id).toBe(true);
        for (const reactors of Object.values(item.reactions)) for (const person of reactors) expect(people, item.id).toContain(person);
        if (item.attachment && "photo" in item.attachment) expect(photos[item.attachment.photo]).toBeDefined();
      }
    }
    for (const { members, owner } of demoGroups) {
      expect(members).toContain(owner);
      for (const member of members) expect(getMember(member), member).toBeDefined();
    }
    for (const { actor, groupId } of demoNotifications) {
      expect(getMember(actor)).toBeDefined();
      if (groupId) expect(demoGroups.some(({ id }) => id === groupId)).toBe(true);
    }
    for (const id of [...demoOnline, ...demoMessageRequests.map(({ from }) => from)]) expect(getMember(id), id).toBeDefined();
    for (const id of initiallyReadNotifications) expect(demoNotifications.some((item) => item.id === id)).toBe(true);
  });
  it("is in order and dated before the demo's now", () => {
    for (const { messages } of all) {
      const times = messages.map(({ sentAt }) => Date.parse(sentAt));
      expect(times).toEqual([...times].sort((a, b) => a - b));
      expect(times.at(-1)).toBeLessThan(demoNow.getTime());
    }
  });
  it("has the seven groups and every kind of notification", () => {
    expect(demoGroups.map(({ name }) => name).sort()).toEqual([
      "Bible Study Community", "Christian Students", "Faith & Daily Life", "Global Missions Community", "Prayer & Encouragement", "Worship & Fellowship", "Young Christians",
    ]);
    expect(new Set(demoNotifications.map(({ kind }) => kind))).toEqual(new Set(notificationKinds));
  });
  it("puts each person in one state only: connected, asked or asking", () => {
    const people = [...demoConnections, ...demoIncomingConnections, ...demoOutgoingConnections].map(({ member }) => member);
    expect(new Set(people).size).toBe(people.length);
    for (const { from } of demoMessageRequests) expect(demoConnections.some(({ member }) => member === from)).toBe(false);
  });
});

it("has a page for every address in the menu", () => {
  const root = "src/app/[locale]/(social)/(communication)";
  const pages = [...communicationNavigation.map(({ href }) => href).filter((href) => href !== routes.community.feed), ...Object.values(routes.connections), "/messages/[id]", "/messages/groups/[groupId]"];
  for (const href of pages) expect(["(inbox)", "(pages)"].filter((part) => existsSync(`${root}/${part}${href}/page.tsx`)), href).toHaveLength(1);
});

describe("inbox", () => {
  it("sorts pinned conversations first, then by latest message", () => {
    const list = selectInbox(initialState, "all");
    expect(list.slice(0, 2).every(({ pinned }) => pinned)).toBe(true);
    const times = list.slice(2).map(({ messages }) => Date.parse(messages.at(-1)!.sentAt));
    expect(times).toEqual([...times].sort((a, b) => b - a));
  });
  it("divides conversations into sections", () => {
    expect(selectInbox(initialState, "personal").every(({ kind }) => kind === "direct")).toBe(true);
    expect(selectInbox(initialState, "groups").every(({ kind }) => kind === "group")).toBe(true);
    expect(selectInbox(initialState, "unread").every(({ unread }) => unread > 0)).toBe(true);
    expect(selectInbox(initialState, "archived").map(({ id }) => id).sort()).toEqual(["christian-students", "jonas_lindqvist"]);
    expect(selectInbox(initialState, "all").some(({ archived }) => archived)).toBe(false);
  });
  it("leaves out invitations and blocked people", () => {
    expect(selectInbox(initialState, "all").some(({ id }) => id === "global-missions")).toBe(false);
    expect(selectInbox(run({ type: "block", member: "grace_kim" }), "all").some(({ id }) => id === "grace_kim")).toBe(false);
  });
  it("finds conversations by name", () => {
    expect(selectInbox(initialState, "all", "grace").map(({ id }) => id)).toEqual(["grace_kim"]);
  });
  it("counts, reads and marks as unread, and remembers where new messages began", () => {
    const before = countUnread(initialState);
    const read = run({ type: "read", conversationId: "miriam_okafor" });
    expect(countUnread(read)).toBe(before - 1);
    expect(get(read, "miriam_okafor").newFrom).toBe("miriam_okafor-7");
    expect(communicationReducer(read, { type: "read", conversationId: "miriam_okafor" }).conversations).toEqual(read.conversations);
    expect(get(communicationReducer(read, { type: "read", conversationId: "grace_kim" }), "miriam_okafor").newFrom).toBeUndefined();
    expect(countUnread(communicationReducer(read, { type: "markUnread", conversationId: "miriam_okafor" }))).toBe(before);
  });
  it("archives, and unpins what it archives", () => {
    const state = run({ type: "toggleArchive", conversationId: "miriam_okafor" });
    expect(get(state, "miriam_okafor")).toMatchObject({ archived: true, pinned: false });
  });
  it("removes a conversation until something new is written", () => {
    const removed = run({ type: "removeConversation", conversationId: "grace_kim" });
    expect(selectInbox(removed, "all").some(({ id }) => id === "grace_kim")).toBe(false);
    const again = communicationReducer(removed, { type: "send", conversationId: "grace_kim", message: text("Hi") });
    expect(get(again, "grace_kim").messages).toHaveLength(1);
    expect(selectInbox(again, "all").some(({ id }) => id === "grace_kim")).toBe(true);
  });
});

describe("messages", () => {
  it("starts a conversation with the first message", () => {
    expect(findConversation(initialState, "ana_beltran", "direct")?.messages).toEqual([]);
    const state = run({ type: "send", conversationId: "sina_faleolo", message: text("Talofa!") });
    expect(get(state, "sina_faleolo").messages).toHaveLength(1);
  });
  it("cannot be written to oneself, a stranger or an unknown group", () => {
    expect(findConversation(initialState, me, "direct")).toBeUndefined();
    expect(findConversation(initialState, "nobody", "direct")).toBeUndefined();
    expect(findConversation(initialState, "local-9", "group")).toBeUndefined();
  });
  it("brings an archived conversation back when written to", () => {
    expect(get(run({ type: "send", conversationId: "jonas_lindqvist", message: text("Hi") }), "jonas_lindqvist").archived).toBe(false);
  });
  it("edits and deletes only one's own", () => {
    const conversationId = "miriam_okafor";
    const edited = run({ type: "edit", conversationId, messageId: "miriam_okafor-1", body: "New" }, { type: "edit", conversationId, messageId: "miriam_okafor-0", body: "New" });
    expect(message(edited, conversationId, "miriam_okafor-1")).toMatchObject({ body: "New", edited: true });
    expect(message(edited, conversationId, "miriam_okafor-0").body).not.toBe("New");
    const deleted = run({ type: "deleteMessage", conversationId, messageId: "miriam_okafor-1" }, { type: "deleteMessage", conversationId, messageId: "miriam_okafor-0" });
    expect(message(deleted, conversationId, "miriam_okafor-1")).toMatchObject({ body: "", deleted: true });
    expect(message(deleted, conversationId, "miriam_okafor-0").deleted).toBeUndefined();
  });
  it("gives each person one reaction", () => {
    const react = (reaction: "🙏" | "❤️") => ({ type: "react", conversationId: "bible-study", messageId: "bible-study-4", reaction }) as const;
    expect(message(run(react("🙏")), "bible-study", "bible-study-4").reactions).toEqual({ "🙌": ["lukas_brandt"], "🙏": [me] });
    expect(message(run(react("🙏"), react("❤️")), "bible-study", "bible-study-4").reactions).toEqual({ "🙌": ["lukas_brandt"], "❤️": [me] });
    expect(message(run(react("🙏"), react("🙏")), "bible-study", "bible-study-4").reactions).toEqual({ "🙌": ["lukas_brandt"] });
  });
  it("groups messages by person, time, day and what is new", () => {
    const rows = buildThread(get(initialState, "miriam_okafor").messages, "miriam_okafor-7");
    expect(rows.filter(({ newDay }) => newDay)).toHaveLength(3);
    expect([rows[4].firstOfGroup, rows[4].lastOfGroup, rows[5].firstOfGroup, rows[5].lastOfGroup]).toEqual([true, false, false, true]);
    expect(rows.findIndex(({ firstUnread }) => firstUnread)).toBe(7);
  });
  it("collects photos and files, newest first", () => {
    expect(sharedMedia(get(initialState, "miriam_okafor")).map(({ message: { id } }) => id)).toEqual(["miriam_okafor-5"]);
  });
});

describe("groups", () => {
  it("are created with the visitor as owner and the chosen settings", () => {
    const state = run({ type: "preferences", change: { groupNotify: "mentions" } }, { type: "createGroup", info, members: ["grace_kim"], stamp });
    expect(group(state, "local-1")).toMatchObject({ owner: me, members: [me, "grace_kim"], notify: "mentions" });
  });
  it("record changes to members and details", () => {
    const groupId = "faith-and-daily-life";
    const state = run(
      { type: "addMembers", groupId, members: ["lukas_brandt", "grace_kim"], stamp },
      { type: "removeMember", groupId, member: "jonas_lindqvist", stamp: { ...stamp, id: "local-2" } },
      { type: "removeMember", groupId, member: me, stamp: { ...stamp, id: "local-3" } },
      { type: "editGroup", groupId, info, stamp: { ...stamp, id: "local-4" } },
    );
    const { members, messages, name } = group(state, groupId);
    expect(members).toEqual([me, "grace_kim", "sina_faleolo", "miriam_okafor", "lukas_brandt"]);
    expect(name).toBe("Friends");
    expect(messages.slice(-3).map((item) => item.kind === "event" && item.event)).toEqual(["added", "removed", "edited"]);
  });
  it("can be joined by invitation, and left", () => {
    const joined = run({ type: "acceptInvitation", groupId: "global-missions", stamp });
    expect(group(joined, "global-missions").members).toContain(me);
    expect(selectInbox(joined, "groups").some(({ id }) => id === "global-missions")).toBe(true);
    expect(group(run({ type: "leaveGroup", groupId: "bible-study" }), "bible-study")).toBeUndefined();
  });
  it("need a name and someone to talk to", () => {
    expect(validateGroup({ ...info, name: " " }, [])).toEqual({ name: "nameRequired", members: "membersRequired" });
    expect(validateGroup({ ...info, name: "x".repeat(groupNameLimit + 1), description: "x".repeat(301) })).toEqual({ name: "nameLong", description: "descriptionLong" });
    expect(validateGroup(info, ["grace_kim"])).toEqual({});
  });
});

describe("requests and connections", () => {
  it("moves an accepted message request into the inbox, unread", () => {
    const state = run({ type: "acceptRequest", member: "ana_beltran" });
    expect(state.requests.some(({ from }) => from === "ana_beltran")).toBe(false);
    expect(get(state, "ana_beltran")).toMatchObject({ unread: 2 });
  });
  it("treats an answer as accepting, and keeps the order", () => {
    const state = run({ type: "send", conversationId: "ana_beltran", message: text("Yes!") });
    expect(state.requests).toHaveLength(2);
    expect(get(state, "ana_beltran").messages.map(({ author }) => author)).toEqual(["ana_beltran", "ana_beltran", me]);
  });
  it("declines without a trace in the inbox", () => {
    const state = run({ type: "declineRequest", member: "ana_beltran" });
    expect(get(state, "ana_beltran")).toBeUndefined();
  });
  it("sends, cancels, accepts, declines and removes connections", () => {
    const status = (state: CommunicationState, member: string) => connectionStatus(state, member);
    expect(status(run({ type: "connect", member: "ana_beltran", stamp }), "ana_beltran")).toBe("outgoing");
    expect(status(run({ type: "connect", member: "grace_kim", stamp }), "grace_kim")).toBe("connected");
    expect(status(run({ type: "cancelConnection", member: "sina_faleolo" }), "sina_faleolo")).toBe("none");
    const accepted = run({ type: "acceptConnection", member: "priya_thomas", stamp });
    expect(accepted.connections[0].member).toBe("priya_thomas");
    expect(status(accepted, "priya_thomas")).toBe("connected");
    expect(status(run({ type: "declineConnection", member: "priya_thomas" }), "priya_thomas")).toBe("none");
    expect(status(run({ type: "removeConnection", member: "grace_kim" }), "grace_kim")).toBe("none");
  });
  it("ends everything with a blocked person", () => {
    const state = run({ type: "block", member: "mateus_ribeiro" });
    expect(connectionStatus(state, "mateus_ribeiro")).toBe("none");
    expect(state.requests.some(({ from }) => from === "mateus_ribeiro")).toBe(false);
    expect(connectionStatus(communicationReducer(state, { type: "connect", member: "mateus_ribeiro", stamp }), "mateus_ribeiro")).toBe("none");
    const quiet = run({ type: "block", member: "grace_kim" }, { type: "send", conversationId: "grace_kim", message: text("Hi") });
    expect(get(quiet, "grace_kim").messages).toEqual(get(initialState, "grace_kim").messages);
  });
  it("suggests only people without a connection, closest first", () => {
    const people = suggestConnections(initialState, demoMembers).map(({ id }) => id);
    for (const id of people) expect(connectionStatus(initialState, id)).toBe("none");
    expect(people).not.toContain(me);
    expect(people[0]).toBe("claire_dubois");
  });
});

describe("notifications", () => {
  const find = (id: string) => demoNotifications.find((item) => item.id === id)!;
  it("filters by area and by what is new", () => {
    expect(filterNotifications(demoNotifications, "unread", initiallyReadNotifications).map(({ id }) => id)).toEqual(["c1", "c2", "c3", "c4", "c5"]);
    expect(filterNotifications(demoNotifications, "groups", []).map(({ id }) => id)).toEqual(["c2", "c4"]);
  });
  it("leads to where the matter now stands", () => {
    expect(notificationHref(find("c1"), initialState)).toBe("/messages/miriam_okafor");
    expect(notificationHref(find("c5"), initialState)).toBe("/messages/requests");
    expect(notificationHref(find("c5"), run({ type: "acceptRequest", member: "ana_beltran" }))).toBe("/messages/ana_beltran");
    expect(notificationHref(find("c3"), initialState)).toBe("/connections/requests");
    expect(notificationHref(find("c3"), run({ type: "acceptConnection", member: "priya_thomas", stamp }))).toBe("/community/members/priya_thomas");
    expect(notificationHref(find("c4"), initialState)).toBe("/messages/groups/global-missions");
    expect(notificationHref(find("c4"), run({ type: "leaveGroup", groupId: "global-missions" }))).toBe("/messages/groups");
  });
});

describe("search", () => {
  it("finds people, groups and words, ignoring accents and capitals", () => {
    const { messages, groups } = searchCommunication(initialState, "RUTH");
    expect(messages.map(({ message: { id } }) => id)).toContain("bible-study-0");
    expect(groups).toEqual([]);
    expect(searchCommunication(initialState, "worship").groups.map(({ id }) => id)).toEqual(["worship-and-fellowship"]);
    expect(searchCommunication(initialState, "lukas").people.map(({ id }) => id)).toEqual(["lukas_brandt"]);
  });
  it("covers only one's own circle, without blocked people or deleted text", () => {
    expect(searchCommunication(initialState, "claire").people).toEqual([]);
    expect(searchCommunication(run({ type: "block", member: "claire_dubois" }), "Naomi").messages).toEqual([]);
    const deleted = run({ type: "deleteMessage", conversationId: "miriam_okafor", messageId: "miriam_okafor-6" });
    expect(searchCommunication(initialState, "cheering").messages).toHaveLength(1);
    expect(searchCommunication(deleted, "cheering").messages).toHaveLength(0);
  });
  it("finds nothing for an empty query", () => {
    expect(Object.values(searchCommunication(initialState, "  ")).flat()).toEqual([]);
  });
  it("shows the part of a long message that matches", () => {
    const body = `${"a ".repeat(100)}needle ${"b ".repeat(100)}`;
    expect(snippet(body, "needle")).toContain("needle");
    expect(snippet(body, "needle").length).toBeLessThan(130);
    expect(snippet("short", "x")).toBe("short");
  });
});

it("checks attachments", () => {
  expect(validateAttachment({ type: "image/png", size: 1000 })).toBeUndefined();
  expect(validateAttachment({ type: "application/pdf", size: 1000 })).toBeUndefined();
  expect(validateAttachment({ type: "image/svg+xml", size: 1000 })).toBe("imageType");
  expect(validateAttachment({ type: "application/pdf", size: 9 * 1024 * 1024 })).toBe("tooLarge");
});

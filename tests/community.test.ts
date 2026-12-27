import { existsSync, readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { photos } from "@/config/photos";
import { routes } from "@/config/routes";
import { allDemoPosts, demoNotifications, demoNow, getMember } from "@/features/community/data";
import { currentMemberId, demoMembers, initialFollowing } from "@/features/community/data/demo-members";
import { communityNavigation } from "@/features/community/navigation";
import {
  postKinds, prayerCategories, testimonyCategories, topics, type Comment,
} from "@/features/community/types/community";
import { bodyLimit, draftToPost, emptyDraft, validateDraft, validateImage } from "@/features/community/utils/draft";
import {
  canShare, countComments, countReactions, isGuarded, isPrayer, isTestimony, postHref, selectFeed, sortPrayers, sortTestimonies, trendingDiscussions,
} from "@/features/community/utils/posts";
import { communityReducer as reduce, initialState } from "@/features/community/utils/reducer";
import { matches, memberMatches, postMatches } from "@/features/community/utils/search";
import { suggestMembers } from "@/features/community/utils/suggest";
import messages from "@/messages/en";

const me = getMember(currentMemberId)!;
const viewer = { ...me, following: initialFollowing };
const find = (id: string) => allDemoPosts.find((post) => post.id === id)!;
const newComment = (id: string): Comment => ({ id, author: currentMemberId, body: "Amen", publishedAt: demoNow.toISOString(), replies: [] });

describe("community demo data", () => {
  it("has unique ids that are safe in an address", () => {
    const everyComment = (list: Comment[]): Comment[] => list.flatMap((c) => [c, ...everyComment(c.replies)]);
    for (const ids of [allDemoPosts.map((p) => p.id), demoMembers.map((m) => m.id), allDemoPosts.flatMap((p) => everyComment(p.comments)).map((c) => c.id)]) {
      expect(new Set(ids).size).toBe(ids.length);
    }
    // src/proxy.ts skips addresses that contain a dot.
    for (const { id } of [...allDemoPosts, ...demoMembers]) expect(id).toMatch(/^[a-z0-9_-]+$/);
  });
  it("refers only to people, photos and posts that exist", () => {
    const check = (list: Comment[]) => {
      for (const { author, replies } of list) {
        expect(getMember(author), author).toBeDefined();
        check(replies);
      }
    };
    for (const post of allDemoPosts) {
      if (post.author !== null) expect(getMember(post.author), post.id).toBeDefined();
      if (post.image && "photo" in post.image) expect(photos[post.image.photo]).toBeDefined();
      check(post.comments);
    }
    for (const { actor, postId } of demoNotifications) {
      expect(getMember(actor)).toBeDefined();
      if (postId) expect(find(postId), postId).toBeDefined();
    }
    expect(me.following).toBe(initialFollowing.length);
  });
  it("covers every kind of post and every category", () => {
    expect(new Set(allDemoPosts.map((p) => p.kind))).toEqual(new Set(postKinds));
    expect(new Set(allDemoPosts.filter(isTestimony).map((p) => p.category))).toEqual(new Set(testimonyCategories));
    expect(new Set(allDemoPosts.filter(isPrayer).map((p) => p.category))).toEqual(new Set(prayerCategories));
    expect(new Set(allDemoPosts.flatMap((p) => p.topics))).toEqual(new Set(topics));
  });
  it("is dated before the demo's now, and replies follow what they answer", () => {
    for (const post of allDemoPosts) {
      expect(Date.parse(post.publishedAt)).toBeLessThan(demoNow.getTime());
      for (const comment of post.comments) {
        expect(Date.parse(comment.publishedAt), comment.id).toBeGreaterThan(Date.parse(post.publishedAt));
        for (const reply of comment.replies) expect(Date.parse(reply.publishedAt), reply.id).toBeGreaterThan(Date.parse(comment.publishedAt));
      }
    }
  });
});

describe("community pages", () => {
  const root = "src/app/[locale]/(social)";
  it("exist for every address in the menu", () => {
    // Messages and connections have their own test.
    for (const { href } of communityNavigation.filter((item) => item.href.startsWith(routes.community.feed) && !item.href.startsWith(routes.community.members))) {
      expect(existsSync(`${root}${href}/page.tsx`), href).toBe(true);
    }
  });
  it("exist for every kind of post", () => {
    for (const post of allDemoPosts) expect(existsSync(`${root}${postHref(post).replace(/[^/]+$/, "[id]")}/page.tsx`)).toBe(true);
  });
});

describe("feeds", () => {
  it("shows only followed people in Following, and never someone unnamed", () => {
    const feed = selectFeed(allDemoPosts, "following", viewer);
    expect(feed.length).toBeGreaterThan(3);
    for (const { author } of feed) expect(initialFollowing).toContain(author);
  });
  it("sorts Latest by date and keeps every post in For You", () => {
    const times = selectFeed(allDemoPosts, "latest", viewer).map((p) => Date.parse(p.publishedAt));
    expect(times).toEqual([...times].sort((a, b) => b - a));
    expect(selectFeed(allDemoPosts, "forYou", viewer)).toHaveLength(allDemoPosts.length);
  });
  it("puts a post just written first", () => {
    const mine = draftToPost({ ...emptyDraft, body: "Hello" }, "local-1", demoNow.toISOString());
    expect(selectFeed([...allDemoPosts, mine], "forYou", viewer)[0].id).toBe("local-1");
  });
  it("puts the newest of someone's own posts first, whatever their kinds", () => {
    const at = (second: number) => new Date(demoNow.getTime() + second * 1000).toISOString();
    const story = draftToPost({ ...emptyDraft, kind: "testimony", title: "Story", body: "Hello" }, "local-1", at(1));
    const question = draftToPost({ ...emptyDraft, kind: "question", title: "Why", body: "Hello" }, "local-2", at(2));
    expect(selectFeed([story, question, ...allDemoPosts], "forYou", viewer).slice(0, 2).map(({ id }) => id)).toEqual(["local-2", "local-1"]);
  });
  it("orders testimonies by discussion and requests by need", () => {
    const counts = sortTestimonies(allDemoPosts.filter(isTestimony), "discussed").map((p) => countComments(p.comments));
    expect(counts).toEqual([...counts].sort((a, b) => b - a));
    const praying = sortPrayers(allDemoPosts.filter(isPrayer), "fewest").map((p) => p.praying);
    expect(praying).toEqual([...praying].sort((a, b) => a - b));
  });
  it("keeps prayer requests out of trending", () => {
    expect(trendingDiscussions(allDemoPosts, 50).some(isPrayer)).toBe(false);
  });
});

describe("interactions", () => {
  it("replaces a reaction, and takes it back when repeated", () => {
    const post = find("sunday-lunch");
    const liked = reduce(initialState, { type: "react", postId: post.id, reaction: "like" });
    const loved = reduce(liked, { type: "react", postId: post.id, reaction: "love" });
    expect(loved.reactions[post.id]).toBe("love");
    expect(countReactions(post, loved.reactions[post.id])).toBe(countReactions(post) + 1);
    expect(reduce(loved, { type: "react", postId: post.id, reaction: "love" }).reactions[post.id]).toBeUndefined();
  });
  it("counts a prayer once", () => {
    const once = reduce(initialState, { type: "pray", postId: "dry-season" });
    expect(reduce(once, { type: "pray", postId: "dry-season" })).toBe(once);
  });
  it("adds comments and replies and leaves other posts untouched", () => {
    const before = find("sunday-lunch");
    let state = reduce(initialState, { type: "comment", postId: before.id, comment: newComment("a") });
    state = reduce(state, { type: "comment", postId: before.id, parentId: "a", comment: newComment("b") });
    const after = state.posts.find((p) => p.id === before.id)!;
    expect(countComments(after.comments)).toBe(countComments(before.comments) + 2);
    expect(state.posts.filter((p) => p.id !== before.id).every((p) => allDemoPosts.includes(p))).toBe(true);
  });
  it("saves, follows and hides, each with a way back", () => {
    let state = reduce(initialState, { type: "toggleSaved", postId: "x" });
    expect(state.saved).toEqual(["x"]);
    state = reduce(state, { type: "toggleSaved", postId: "x" });
    state = reduce(state, { type: "toggleFollow", memberId: "ana_beltran" });
    expect(state.following).toContain("ana_beltran");
    state = reduce(state, { type: "toggleFollow", memberId: "ana_beltran" });
    state = reduce(state, { type: "hide", postId: "x" });
    state = reduce(state, { type: "unhide", postId: "x" });
    expect(state).toEqual({ ...initialState });
  });
  it("does not let people follow themselves, or suggest it", () => {
    expect(reduce(initialState, { type: "toggleFollow", memberId: currentMemberId })).toBe(initialState);
    const suggested = suggestMembers(demoMembers, me, initialFollowing).map((m) => m.id);
    expect(suggested).not.toContain(currentMemberId);
    expect(suggested.some((id) => initialFollowing.includes(id))).toBe(false);
  });
});

describe("composer", () => {
  it("names what is missing for each kind", () => {
    expect(validateDraft(emptyDraft)).toEqual({ body: "bodyRequired" });
    expect(validateDraft({ ...emptyDraft, kind: "verse", body: "Jesus wept." })).toEqual({ reference: "referenceRequired" });
    expect(validateDraft({ ...emptyDraft, kind: "testimony", body: "Short." })).toEqual({ title: "titleRequired", body: "bodyShort" });
    expect(validateDraft({ ...emptyDraft, body: "a".repeat(bodyLimit.general + 1) })).toEqual({ body: "bodyLong" });
  });
  it("accepts photos only, up to the limit", () => {
    expect(validateImage({ type: "image/png", size: 1000 })).toBeUndefined();
    expect(validateImage({ type: "application/pdf", size: 1000 })).toBe("imageType");
    expect(validateImage({ type: "image/svg+xml", size: 1000 })).toBe("imageType");
    expect(validateImage({ type: "image/png", size: 9 * 1024 * 1024 })).toBe("imageSize");
  });
  it("leaves no trace of the author on an unnamed request, and drops its photo", () => {
    const post = draftToPost(
      { ...emptyDraft, kind: "prayer", title: "Peace", body: "Please pray.", anonymous: true, image: { url: "blob:x", name: "me.jpg", alt: "Me" } },
      "local-1", demoNow.toISOString(),
    );
    expect(post.author).toBeNull();
    expect(post.image).toBeUndefined();
    expect(JSON.stringify(post)).not.toContain(currentMemberId);
  });
});

describe("privacy of prayer requests", () => {
  const guarded = allDemoPosts.filter(isGuarded);
  it("does not find guarded requests by their text", () => {
    expect(guarded.length).toBeGreaterThan(0);
    expect(postMatches(find("waiting-for-results"), "Thursday")).toBe(false);
    expect(postMatches(find("waiting-for-results"), "test results")).toBe(true);
  });
  it("offers no link to a community-only request", () => {
    for (const post of allDemoPosts.filter(isPrayer)) expect(canShare(post)).toBe(post.visibility === "public");
  });
});

describe("search", () => {
  it("ignores case and accents and needs every word", () => {
    expect(memberMatches(getMember("ana_beltran")!, "BELTRAN")).toBe(true);
    expect(matches("bus seat", ["An empty seat on the bus"])).toBe(true);
    expect(matches("bus train", ["An empty seat on the bus"])).toBe(false);
  });
  it("finds posts by author, title, text and reference", () => {
    for (const [id, query] of [["sunday-lunch", "sina"], ["the-notebook", "prayer notebook"], ["football-and-psalms", "half time"], ["fear-thou-not", "isaiah 41"]]) {
      expect(postMatches(find(id), query), query).toBe(true);
    }
  });
});

it("stays a demonstration: no requests, one stored preference, plain wording", () => {
  const files = readdirSync("src/features/community", { recursive: true, encoding: "utf8" }).filter((f) => /\.tsx?$/.test(f));
  const source = files.map((f) => readFileSync(`src/features/community/${f}`, "utf8"));
  expect(source.join("\n")).not.toMatch(/fetch\(|XMLHttpRequest|"use server"|document\.cookie/);
  expect(source.filter((s) => s.includes("localStorage"))).toHaveLength(1);
  expect(messages.CommunityApp.demo.notice).toMatch(/fictional/);
  expect(messages.CommunityApp.report.doneTitle).toMatch(/No report was sent/);
});


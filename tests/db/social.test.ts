import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { actAs, attempt, createDatabase, createUser, type Db } from "./harness";

/**
 * Phase 4 policy tests: every rule is exercised as the real database roles
 * (anon / authenticated) with Row Level Security, column grants and triggers.
 */

let db: Db;
let alice: string; // public profile
let bob: string; // public profile
let carol: string; // members-only profile
let dave: string; // private profile
let mod: string; // moderator
let admin: string; // admin

async function setup(name: string, visibility: "public" | "members" | "private") {
  const id = await createUser(db, `${name}@example.test`, { full_name: `${name[0].toUpperCase()}${name.slice(1)}` });
  await actAs(db, "owner");
  await db.query("update profiles set username = $2 where id = $1", [id, name]);
  await db.query("update user_settings set profile_visibility = $2 where user_id = $1", [id, visibility]);
  return id;
}

async function post(
  as: string,
  content: string,
  extra: { visibility?: string; category?: string; type?: string; verse?: string } = {},
) {
  await actAs(db, as);
  const { rows } = await db.query<{ id: string }>(
    `insert into posts (user_id, content, category, post_type, visibility, verse_reference)
     values ($1, $2, $3, $4, $5, $6) returning id`,
    [as, content, extra.category ?? "faith", extra.type ?? "text", extra.visibility ?? "public", extra.verse ?? null],
  );
  // Keep test users under the 10-posts-per-10-minutes limit (tested separately).
  await actAs(db, "owner");
  await db.query("update posts set created_at = created_at - interval '2 minutes' where user_id = $1", [as]);
  return rows[0].id;
}

async function visibleIds(as: string | "anon", ids: string[]) {
  await actAs(db, as);
  const { rows } = await db.query<{ id: string }>("select id from posts where id = any($1)", [ids]);
  return rows.map((r) => r.id).sort();
}

async function feed(as: string | "anon", feedName: string, params: Record<string, unknown> = {}) {
  await actAs(db, as);
  const { rows } = await db.query<{ id: string; content: string; liked_by_me: boolean; bookmarked_by_me: boolean; like_count: number }>(
    `select * from get_feed(p_feed => $1, p_limit => $2, p_category => $3::post_category,
       p_author => $4, p_hashtag => $5, p_query => $6, p_post_id => $7)`,
    [
      feedName,
      params.limit ?? 50,
      params.category ?? null,
      params.author ?? null,
      params.hashtag ?? null,
      params.query ?? null,
      params.postId ?? null,
    ],
  );
  return rows;
}

beforeAll(async () => {
  db = await createDatabase();
  alice = await setup("alice", "public");
  bob = await setup("bob", "public");
  carol = await setup("carol", "members");
  dave = await setup("dave", "private");
  mod = await setup("grace_mod", "public");
  admin = await setup("admin1", "public");
  await actAs(db, "owner");
  await db.query("insert into user_roles (user_id, role) values ($1, 'moderator'), ($2, 'admin')", [mod, admin]);
});

afterEach(async () => {
  await actAs(db, "owner");
});

describe("posts", () => {
  it("logged-out visitors cannot create posts", async () => {
    await actAs(db, "anon");
    const result = await attempt(db, "insert into posts (user_id, content, category) values ($1, 'hi', 'faith')", [alice]);
    expect(result.ok).toBe(false);
  });

  it("members create text posts, but only as themselves", async () => {
    const id = await post(alice, "Grace and peace to you all.");
    expect(id).toMatch(/[0-9a-f-]{36}/);
    await actAs(db, alice);
    const forged = await attempt(db, "insert into posts (user_id, content, category) values ($1, 'forged', 'faith')", [bob]);
    expect(forged.ok).toBe(false);
  });

  it("cannot set status, counters or timestamps when creating", async () => {
    await actAs(db, alice);
    const result = await attempt(
      db,
      "insert into posts (user_id, content, category, status, like_count) values ($1, 'x', 'faith', 'published', 999)",
      [alice],
    );
    expect(result.ok).toBe(false);
  });

  it("rejects empty and over-long posts, and verse posts without a reference", async () => {
    await actAs(db, alice);
    expect((await attempt(db, "insert into posts (user_id, content, category) values ($1, '   ', 'faith')", [alice])).ok).toBe(false);
    expect((await attempt(db, "insert into posts (user_id, content, category) values ($1, repeat('a', 3001), 'faith')", [alice])).ok).toBe(false);
    expect(
      (await attempt(db, "insert into posts (user_id, content, category, post_type) values ($1, 'For God so loved', 'bible_verses', 'bible_verse')", [alice])).ok,
    ).toBe(false);
    const verse = await post(alice, "For God so loved the world…", { category: "bible_verses", type: "bible_verse", verse: "John 3:16" });
    expect(verse).toBeTruthy();
  });

  it("limits posting to 10 posts in 10 minutes", async () => {
    const eve = await setup("eve", "public");
    await actAs(db, eve);
    for (let i = 0; i < 10; i++) {
      await db.query("insert into posts (user_id, content, category) values ($1, $2, 'faith')", [eve, `Post number ${i}`]);
    }
    const eleventh = await attempt(db, "insert into posts (user_id, content, category) values ($1, 'One too many', 'faith')", [eve]);
    expect(eleventh).toMatchObject({ ok: false, error: "oic:rate_limited" });
  });

  it("blocks the same post twice within an hour", async () => {
    await post(bob, "Duplicate check message");
    await actAs(db, bob);
    const again = await attempt(db, "insert into posts (user_id, content, category) values ($1, 'Duplicate check message', 'faith')", [bob]);
    expect(again).toMatchObject({ ok: false, error: "oic:duplicate_post" });
  });

  it("authors edit their own posts; others cannot", async () => {
    const id = await post(alice, "Original text");
    await actAs(db, alice);
    const own = await attempt(db, "update posts set content = 'Edited text' where id = $1", [id]);
    expect(own.affected).toBe(1);
    const { rows } = await db.query<{ edited: boolean }>("select edited_at is not null as edited from posts where id = $1", [id]);
    expect(rows[0].edited).toBe(true);

    await actAs(db, bob);
    const other = await attempt(db, "update posts set content = 'Hacked' where id = $1", [id]);
    expect(other.ok && other.affected === 0).toBe(true);
    const status = await attempt(db, "update posts set status = 'removed' where id = $1", [id]);
    expect(status.ok).toBe(false);
  });

  it("authors delete their own posts; others cannot", async () => {
    const id = await post(alice, "Delete me later");
    await actAs(db, bob);
    expect((await attempt(db, "delete from posts where id = $1", [id])).affected).toBe(0);
    await actAs(db, alice);
    expect((await attempt(db, "delete from posts where id = $1", [id])).affected).toBe(1);
  });

  it("counts published posts on the profile", async () => {
    await actAs(db, "owner");
    const before = (await db.query<{ n: number }>("select post_count as n from profiles where id = $1", [carol])).rows[0].n;
    const id = await post(carol, "Counting post");
    await actAs(db, "owner");
    expect((await db.query<{ n: number }>("select post_count as n from profiles where id = $1", [carol])).rows[0].n).toBe(before + 1);
    await actAs(db, carol);
    await db.query("delete from posts where id = $1", [id]);
    await actAs(db, "owner");
    expect((await db.query<{ n: number }>("select post_count as n from profiles where id = $1", [carol])).rows[0].n).toBe(before);
  });
});

describe("post visibility", () => {
  let pub: string;
  let followers: string;
  let priv: string;
  let carolPub: string;
  let davePub: string;

  beforeAll(async () => {
    pub = await post(alice, "Public post by Alice");
    followers = await post(alice, "Followers-only post by Alice", { visibility: "followers" });
    priv = await post(alice, "Private post by Alice", { visibility: "private" });
    carolPub = await post(carol, "Public post by members-only Carol");
    davePub = await post(dave, "Public post by private Dave");
  });

  it("visitors see only public posts of public profiles", async () => {
    expect(await visibleIds("anon", [pub, followers, priv, carolPub, davePub])).toEqual([pub].sort());
  });

  it("members see public posts of public and members-only profiles, never private profiles", async () => {
    expect(await visibleIds(bob, [pub, followers, priv, carolPub, davePub])).toEqual([pub, carolPub].sort());
  });

  it("followers-only posts are visible to followers", async () => {
    await actAs(db, bob);
    await db.query("insert into follows (follower_id, following_id) values ($1, $2)", [bob, alice]);
    expect(await visibleIds(bob, [followers])).toEqual([followers]);
    await db.query("delete from follows where follower_id = $1 and following_id = $2", [bob, alice]);
    expect(await visibleIds(bob, [followers])).toEqual([]);
  });

  it("private posts are visible only to the author — not even to staff through normal reads", async () => {
    expect(await visibleIds(alice, [priv])).toEqual([priv]);
    expect(await visibleIds(mod, [priv])).toEqual([]);
    expect(await visibleIds(admin, [priv])).toEqual([]);
  });

  it("feeds apply the same rules", async () => {
    const anonFeed = (await feed("anon", "latest")).map((r) => r.id);
    expect(anonFeed).toContain(pub);
    expect(anonFeed).not.toContain(followers);
    expect(anonFeed).not.toContain(priv);
    expect(anonFeed).not.toContain(carolPub);
    expect(anonFeed).not.toContain(davePub);

    const single = await feed(bob, "single", { postId: priv });
    expect(single).toEqual([]);
  });

  it("hidden and removed posts disappear for everyone but the author", async () => {
    const id = await post(alice, "Soon to be hidden");
    await actAs(db, mod);
    await db.query("select moderate_content('post', $1, 'hide_post', 'Test hide')", [id]);
    expect(await visibleIds(bob, [id])).toEqual([]);
    expect(await visibleIds("anon", [id])).toEqual([]);
    expect(await visibleIds(alice, [id])).toEqual([id]);
    expect((await feed(bob, "latest")).map((r) => r.id)).not.toContain(id);
  });
});

describe("likes", () => {
  let id: string;
  beforeAll(async () => {
    id = await post(alice, "Please like this");
  });

  it("members like and unlike; the count follows", async () => {
    await actAs(db, bob);
    await db.query("insert into likes (post_id, user_id) values ($1, $2)", [id, bob]);
    let [row] = await feed(bob, "single", { postId: id });
    expect(row).toMatchObject({ like_count: 1, liked_by_me: true });
    await db.query("delete from likes where post_id = $1 and user_id = $2", [id, bob]);
    [row] = await feed(bob, "single", { postId: id });
    expect(row).toMatchObject({ like_count: 0, liked_by_me: false });
  });

  it("prevents duplicate likes at database level", async () => {
    await actAs(db, carol);
    await db.query("insert into likes (post_id, user_id) values ($1, $2)", [id, carol]);
    const again = await attempt(db, "insert into likes (post_id, user_id) values ($1, $2)", [id, carol]);
    expect(again.ok).toBe(false);
  });

  it("cannot like on behalf of someone else or change counts", async () => {
    await actAs(db, bob);
    expect((await attempt(db, "insert into likes (post_id, user_id) values ($1, $2)", [id, carol])).ok).toBe(false);
    expect((await attempt(db, "update posts set like_count = 1000 where id = $1", [id])).ok).toBe(false);
    expect((await attempt(db, "delete from likes where user_id = $1", [carol])).affected).toBe(0);
  });

  it("cannot like posts you cannot see", async () => {
    const priv = await post(alice, "Private, no likes", { visibility: "private" });
    await actAs(db, bob);
    expect((await attempt(db, "insert into likes (post_id, user_id) values ($1, $2)", [priv, bob])).ok).toBe(false);
  });

  it("who liked what is private", async () => {
    await actAs(db, alice);
    const { rows } = await db.query("select * from likes where post_id = $1", [id]);
    expect(rows).toEqual([]);
  });
});

describe("comments", () => {
  let id: string;
  let top: string;
  beforeAll(async () => {
    id = await post(alice, "Discuss Romans 8");
  });

  it("members comment and reply; counts follow", async () => {
    await actAs(db, bob);
    top = (await db.query<{ id: string }>("insert into comments (post_id, user_id, content) values ($1, $2, 'Amen!') returning id", [id, bob])).rows[0].id;
    await actAs(db, carol);
    await db.query("insert into comments (post_id, user_id, parent_comment_id, content) values ($1, $2, $3, 'Agreed')", [id, carol, top]);
    await actAs(db, "owner");
    const { rows } = await db.query<{ comment_count: number; reply_count: number }>(
      "select p.comment_count, c.reply_count from posts p join comments c on c.id = $2 where p.id = $1",
      [id, top],
    );
    expect(rows[0]).toEqual({ comment_count: 2, reply_count: 1 });

    await actAs(db, alice);
    const thread = await db.query<{ content: string; parent_comment_id: string | null }>(
      "select content, parent_comment_id from get_comments($1)",
      [id],
    );
    expect(thread.rows.map((r) => r.content)).toEqual(["Amen!", "Agreed"]);
  });

  it("allows only one level of replies", async () => {
    await actAs(db, "owner");
    const reply = (await db.query<{ id: string }>("select id from comments where parent_comment_id = $1", [top])).rows[0].id;
    await actAs(db, alice);
    const deep = await attempt(db, "insert into comments (post_id, user_id, parent_comment_id, content) values ($1, $2, $3, 'Too deep')", [id, alice, reply]);
    expect(deep).toMatchObject({ ok: false, error: "oic:reply_depth" });
  });

  it("cannot comment as someone else, or edit and delete others' comments", async () => {
    await actAs(db, carol);
    expect((await attempt(db, "insert into comments (post_id, user_id, content) values ($1, $2, 'Fake')", [id, bob])).ok).toBe(false);
    expect((await attempt(db, "update comments set content = 'Changed' where id = $1", [top])).affected).toBe(0);
    expect((await attempt(db, "delete from comments where id = $1", [top])).affected).toBe(0);
    await actAs(db, bob);
    expect((await attempt(db, "update comments set content = 'Amen and amen!' where id = $1", [top])).affected).toBe(1);
  });

  it("rejects empty and over-long comments", async () => {
    await actAs(db, bob);
    expect((await attempt(db, "insert into comments (post_id, user_id, content) values ($1, $2, '  ')", [id, bob])).ok).toBe(false);
    expect((await attempt(db, "insert into comments (post_id, user_id, content) values ($1, $2, repeat('a', 1001))", [id, bob])).ok).toBe(false);
  });

  it("cannot comment on posts you cannot see", async () => {
    const priv = await post(alice, "Private, no comments", { visibility: "private" });
    await actAs(db, bob);
    expect((await attempt(db, "insert into comments (post_id, user_id, content) values ($1, $2, 'Hi')", [priv, bob])).ok).toBe(false);
  });

  it("anonymous visitors can read comments on public posts but not write", async () => {
    await actAs(db, "anon");
    const { rows } = await db.query("select id from comments where post_id = $1", [id]);
    expect(rows.length).toBe(2);
    expect((await attempt(db, "insert into comments (post_id, user_id, content) values ($1, $2, 'x')", [id, bob])).ok).toBe(false);
  });
});

describe("follows", () => {
  it("members follow and unfollow; counts follow", async () => {
    await actAs(db, carol);
    await db.query("insert into follows (follower_id, following_id) values ($1, $2)", [carol, bob]);
    await actAs(db, "owner");
    let { rows } = await db.query<{ follower_count: number }>("select follower_count from profiles where id = $1", [bob]);
    expect(rows[0].follower_count).toBe(1);
    await actAs(db, carol);
    await db.query("delete from follows where follower_id = $1 and following_id = $2", [carol, bob]);
    await actAs(db, "owner");
    ({ rows } = await db.query<{ follower_count: number }>("select follower_count from profiles where id = $1", [bob]));
    expect(rows[0].follower_count).toBe(0);
  });

  it("prevents self-following, duplicates and following on behalf of others", async () => {
    await actAs(db, carol);
    expect((await attempt(db, "insert into follows (follower_id, following_id) values ($1, $1)", [carol])).ok).toBe(false);
    await db.query("insert into follows (follower_id, following_id) values ($1, $2)", [carol, alice]);
    expect((await attempt(db, "insert into follows (follower_id, following_id) values ($1, $2)", [carol, alice])).ok).toBe(false);
    expect((await attempt(db, "insert into follows (follower_id, following_id) values ($1, $2)", [bob, alice])).ok).toBe(false);
  });

  it("private profiles cannot be followed", async () => {
    await actAs(db, bob);
    expect((await attempt(db, "insert into follows (follower_id, following_id) values ($1, $2)", [bob, dave])).ok).toBe(false);
  });

  it("follower lists hide private profiles", async () => {
    await actAs(db, "owner");
    await db.query("insert into follows (follower_id, following_id) values ($1, $2)", [dave, alice]);
    await actAs(db, bob);
    const { rows } = await db.query<{ username: string }>("select username from get_follow_list('alice', 'followers')");
    expect(rows.map((r) => r.username)).toContain("carol");
    expect(rows.map((r) => r.username)).not.toContain("dave");
  });
});

describe("bookmarks", () => {
  it("members bookmark posts and only they can see their bookmarks", async () => {
    const id = await post(alice, "Worth saving");
    await actAs(db, bob);
    await db.query("insert into bookmarks (user_id, post_id) values ($1, $2)", [bob, id]);
    expect((await feed(bob, "bookmarks")).map((r) => r.id)).toContain(id);

    await actAs(db, alice);
    expect((await db.query("select * from bookmarks where user_id = $1", [bob])).rows).toEqual([]);
    expect((await feed(alice, "bookmarks")).map((r) => r.id)).not.toContain(id);
    expect((await attempt(db, "insert into bookmarks (user_id, post_id) values ($1, $2)", [bob, id])).ok).toBe(false);
    await actAs(db, "anon");
    expect((await attempt(db, "select * from bookmarks")).ok).toBe(false);
  });
});

describe("hashtags and search", () => {
  it("extracts, normalizes and deduplicates hashtags", async () => {
    const id = await post(bob, "Morning #Faith and #faith again, #BibleStudy, #Tro_på_Gud, not a#tag, &#39; and #" + "x".repeat(51));
    await actAs(db, "owner");
    const { rows } = await db.query<{ name: string }>(
      "select h.name from post_hashtags ph join hashtags h on h.id = ph.hashtag_id where ph.post_id = $1 order by h.name",
      [id],
    );
    expect(rows.map((r) => r.name)).toEqual(["biblestudy", "faith", "tro_på_gud"]);
    expect((await feed("anon", "hashtag", { hashtag: "FAITH" })).map((r) => r.id)).toContain(id);
  });

  it("updates hashtags when a post is edited", async () => {
    const id = await post(bob, "Hello #Hope");
    await actAs(db, bob);
    await db.query("update posts set content = 'Hello #Joy' where id = $1", [id]);
    expect((await feed("anon", "hashtag", { hashtag: "hope" })).map((r) => r.id)).not.toContain(id);
    expect((await feed("anon", "hashtag", { hashtag: "joy" })).map((r) => r.id)).toContain(id);
  });

  it("clients cannot write hashtags directly", async () => {
    await actAs(db, bob);
    expect((await attempt(db, "insert into hashtags (name) values ('spam')")).ok).toBe(false);
  });

  it("searches posts, members and hashtags within visibility rules", async () => {
    await post(alice, "Walking through Psalm twenty three with gratitude");
    await post(dave, "Psalm twenty three secret");
    const found = await feed("anon", "search", { query: "psalm gratitude" });
    expect(found.map((r) => r.content)).toEqual(["Walking through Psalm twenty three with gratitude"]);

    await actAs(db, bob);
    const people = await db.query<{ username: string }>("select username from search_profiles('a')");
    expect(people.rows).toEqual([]);
    const ppl = await db.query<{ username: string }>("select username from search_profiles('ca')");
    expect(ppl.rows.map((r) => r.username)).toEqual(["carol"]);
    const priv = await db.query<{ username: string }>("select username from search_profiles('dave')");
    expect(priv.rows).toEqual([]);

    await actAs(db, "anon");
    const anonPeople = await db.query<{ username: string }>("select username from search_profiles('carol')");
    expect(anonPeople.rows).toEqual([]);

    const tags = await db.query<{ name: string }>("select name from search_hashtags('#bib')");
    expect(tags.rows.map((r) => r.name)).toEqual(["biblestudy"]);
  });
});

describe("notifications", () => {
  it("are created for likes, follows, comments and replies, without duplicates or self-notices", async () => {
    await actAs(db, "owner");
    await db.query("delete from notifications");
    const id = await post(alice, "Notify me");
    await actAs(db, bob);
    await db.query("insert into likes (post_id, user_id) values ($1, $2)", [id, bob]);
    await db.query("delete from likes where post_id = $1 and user_id = $2", [id, bob]);
    await db.query("insert into likes (post_id, user_id) values ($1, $2)", [id, bob]);
    const c = (await db.query<{ id: string }>("insert into comments (post_id, user_id, content) values ($1, $2, 'Hello') returning id", [id, bob])).rows[0].id;
    await actAs(db, alice);
    await db.query("insert into likes (post_id, user_id) values ($1, $2)", [id, alice]);
    await db.query("insert into comments (post_id, user_id, parent_comment_id, content) values ($1, $2, $3, 'Thanks Bob')", [id, alice, c]);

    await actAs(db, alice);
    const forAlice = await db.query<{ type: string; actor_username: string }>("select type, actor_username from get_notifications()");
    expect(forAlice.rows.map((r) => r.type).sort()).toEqual(["post_comment", "post_like"]);
    expect(forAlice.rows.every((r) => r.actor_username === "bob")).toBe(true);

    await actAs(db, bob);
    const forBob = await db.query<{ type: string }>("select type from get_notifications()");
    expect(forBob.rows.map((r) => r.type)).toEqual(["comment_reply"]);
  });

  it("cannot be created, read or reassigned by other members", async () => {
    await actAs(db, bob);
    expect((await attempt(db, "insert into notifications (user_id, type, title) values ($1, 'x', 'x')", [alice])).ok).toBe(false);
    expect((await db.query("select * from notifications where user_id = $1", [alice])).rows).toEqual([]);
    expect((await attempt(db, "update notifications set user_id = $1", [bob])).ok).toBe(false);
  });

  it("respect the in-app notification setting", async () => {
    await actAs(db, "owner");
    await db.query("update user_settings set in_app_notifications = false where user_id = $1", [carol]);
    await actAs(db, bob);
    await db.query("insert into follows (follower_id, following_id) values ($1, $2)", [bob, carol]);
    await actAs(db, carol);
    expect((await db.query("select * from notifications where type = 'new_follower'")).rows).toEqual([]);
  });
});

describe("blocking and muting", () => {
  let alicePost: string;
  beforeAll(async () => {
    alicePost = await post(alice, "Alice speaks about patience");
    await actAs(db, bob);
    await attempt(db, "insert into follows (follower_id, following_id) values ($1, $2)", [bob, alice]);
  });

  it("blocking hides content both ways, ends follows and stops interactions", async () => {
    await actAs(db, alice);
    await db.query("insert into blocks (blocker_id, blocked_id) values ($1, $2)", [alice, bob]);

    await actAs(db, "owner");
    expect((await db.query("select * from follows where follower_id = $1 and following_id = $2", [bob, alice])).rows).toEqual([]);

    expect(await visibleIds(bob, [alicePost])).toEqual([]);
    await actAs(db, bob);
    expect((await attempt(db, "insert into follows (follower_id, following_id) values ($1, $2)", [bob, alice])).ok).toBe(false);
    expect((await attempt(db, "insert into comments (post_id, user_id, content) values ($1, $2, 'hi')", [alicePost, bob])).ok).toBe(false);
    expect((await attempt(db, "insert into likes (post_id, user_id) values ($1, $2)", [alicePost, bob])).ok).toBe(false);
    expect((await db.query("select * from get_profile_card('alice')")).rows).toEqual([]);

    const bobPost = await post(bob, "Bob's thoughts on patience");
    expect(await visibleIds(alice, [bobPost])).toEqual([]);

    await actAs(db, bob);
    expect((await db.query("select * from blocks")).rows).toEqual([]);

    await actAs(db, alice);
    await db.query("delete from blocks where blocker_id = $1 and blocked_id = $2", [alice, bob]);
    expect(await visibleIds(bob, [alicePost])).toEqual([alicePost]);
  });

  it("muting hides the member from feeds but not from their profile, silently", async () => {
    const carolPost = await post(carol, "Carol on hope and patience");
    await actAs(db, bob);
    await db.query("insert into mutes (muter_id, muted_id) values ($1, $2)", [bob, carol]);
    expect((await feed(bob, "latest")).map((r) => r.id)).not.toContain(carolPost);
    expect((await feed(bob, "author", { author: "carol" })).map((r) => r.id)).toContain(carolPost);

    await actAs(db, carol);
    expect((await db.query("select * from mutes")).rows).toEqual([]);
    await actAs(db, bob);
    await db.query("delete from mutes where muter_id = $1 and muted_id = $2", [bob, carol]);
  });
});

describe("reports and moderation", () => {
  let target: string;
  let reportId: string;
  beforeAll(async () => {
    target = await post(bob, "Questionable content");
  });

  it("members report content once; the reported member cannot see the report", async () => {
    await actAs(db, carol);
    reportId = (
      await db.query<{ id: string }>(
        "insert into reports (reporter_id, target_type, target_id, reason, details) values ($1, 'post', $2, 'spam', 'Looks like spam') returning id",
        [carol, target],
      )
    ).rows[0].id;
    const dup = await attempt(db, "insert into reports (reporter_id, target_type, target_id, reason) values ($1, 'post', $2, 'other')", [carol, target]);
    expect(dup.ok).toBe(false);

    await actAs(db, bob);
    expect((await db.query("select * from reports")).rows).toEqual([]);
    const own = await attempt(db, "insert into reports (reporter_id, target_type, target_id, reason) values ($1, 'post', $2, 'spam')", [bob, target]);
    expect(own).toMatchObject({ ok: false, error: "oic:own_content" });
  });

  it("ordinary members cannot use moderation tools or read moderation data", async () => {
    await actAs(db, carol);
    expect((await attempt(db, "select * from moderation_reports()")).ok).toBe(false);
    expect((await attempt(db, "select moderate_content('post', $1, 'remove_post', 'nope')", [target])).ok).toBe(false);
    expect((await attempt(db, "insert into moderation_actions (target_type, target_id, action) values ('post', $1, 'remove_post')", [target])).ok).toBe(false);
    expect((await db.query("select * from moderation_actions")).rows).toEqual([]);
    await actAs(db, "anon");
    expect((await attempt(db, "select * from moderation_reports()")).ok).toBe(false);
  });

  it("members cannot make themselves moderators", async () => {
    await actAs(db, carol);
    expect((await attempt(db, "insert into user_roles (user_id, role) values ($1, 'moderator')", [carol])).ok).toBe(false);
    expect((await attempt(db, "select set_user_role($1, 'moderator', true)", [carol])).ok).toBe(false);
  });

  it("moderators see the queue, act with a reason, and the action is audited and notified", async () => {
    await actAs(db, mod);
    const queue = await db.query<{ id: string; reporter_username: string; target_content: string }>("select * from moderation_reports()");
    expect(queue.rows.find((r) => r.id === reportId)).toMatchObject({ reporter_username: "carol", target_content: "Questionable content" });

    expect((await attempt(db, "select moderate_content('post', $1, 'remove_post', '')", [target])).ok).toBe(false);
    await db.query("select moderate_content('post', $1, 'remove_post', 'Spam is not allowed', $2)", [target, reportId]);

    await actAs(db, "owner");
    const { rows } = await db.query<{ status: string; report: string; actions: number }>(
      `select p.status, r.status as report,
              (select count(*)::int from moderation_actions where target_id = $1) as actions
         from posts p, reports r where p.id = $1 and r.id = $2`,
      [target, reportId],
    );
    expect(rows[0]).toEqual({ status: "removed", report: "actioned", actions: 1 });

    await actAs(db, bob);
    const notes = await db.query<{ type: string; action: string; action_reason: string; actor_username: string | null }>(
      "select type, action, action_reason, actor_username from get_notifications() where type = 'moderation_action'",
    );
    expect(notes.rows[0]).toEqual({ type: "moderation_action", action: "remove_post", action_reason: "Spam is not allowed", actor_username: null });
  });

  it("moderators cannot restrict accounts; admins can, and restricted members cannot post", async () => {
    await actAs(db, mod);
    expect((await attempt(db, "select moderate_content('profile', $1, 'restrict_account', 'Repeated spam')", [bob])).ok).toBe(false);
    await actAs(db, admin);
    await db.query("select moderate_content('profile', $1, 'restrict_account', 'Repeated spam', null, 3)", [bob]);
    await actAs(db, bob);
    expect((await attempt(db, "insert into posts (user_id, content, category) values ($1, 'still here', 'faith')", [bob])).ok).toBe(false);
  });

  it("members appeal; a different moderator reviews; reversal restores the content", async () => {
    await actAs(db, "owner");
    const action = (await db.query<{ id: string }>("select id from moderation_actions where target_id = $1 and action = 'remove_post'", [target])).rows[0].id;
    await actAs(db, carol);
    expect((await attempt(db, "insert into moderation_appeals (action_id, user_id, message) values ($1, $2, 'not mine')", [action, carol])).ok).toBe(false);
    await actAs(db, bob);
    const appeal = (await db.query<{ id: string }>("insert into moderation_appeals (action_id, user_id, message) values ($1, $2, 'This was a misunderstanding') returning id", [action, bob])).rows[0].id;

    await actAs(db, mod);
    expect((await attempt(db, "select review_appeal($1, true, 'self review')", [appeal])).ok).toBe(false);
    await actAs(db, admin);
    await db.query("select review_appeal($1, true, 'Restored after review')", [appeal]);
    expect(await visibleIds(carol, [target])).toEqual([target]);
  });

  it("staff cannot moderate their own content", async () => {
    const own = await post(mod, "Moderator's own post");
    await actAs(db, mod);
    const result = await attempt(db, "select moderate_content('post', $1, 'hide_post', 'mine')", [own]);
    expect(result).toMatchObject({ ok: false, error: "oic:own_content" });
  });
});

describe("post media storage", () => {
  it("authors upload only into their own post folders; readers need to see the post", async () => {
    const pub = await post(alice, "Photo post");
    const priv = await post(alice, "Private photo post", { visibility: "private" });
    await actAs(db, alice);
    for (const p of [pub, priv]) {
      const path = `${alice}/${p}/abcdefgh1234.webp`;
      await db.query("insert into storage.objects (bucket_id, name, owner) values ('post-media', $1, $2)", [path, alice]);
      await db.query("insert into post_media (post_id, user_id, storage_path, media_type) values ($1, $2, $3, 'image/webp')", [p, alice, path]);
    }
    expect(
      (await attempt(db, "insert into storage.objects (bucket_id, name, owner) values ('post-media', $1, $2)", [`${alice}/${pub}/evil.svg`, alice])).ok,
    ).toBe(false);

    await actAs(db, bob);
    expect(
      (await attempt(db, "insert into storage.objects (bucket_id, name, owner) values ('post-media', $1, $2)", [`${alice}/${pub}/zzzzzzzz9999.webp`, bob])).ok,
    ).toBe(false);
    const { rows } = await db.query<{ name: string }>("select name from storage.objects where bucket_id = 'post-media'");
    expect(rows.map((r) => r.name)).toEqual([`${alice}/${pub}/abcdefgh1234.webp`]);

    await actAs(db, "anon");
    const anonRows = await db.query<{ name: string }>("select name from storage.objects where bucket_id = 'post-media'");
    expect(anonRows.rows.length).toBe(1);
  });
});

describe("member suggestions", () => {
  it("suggest only visible members with posts, never private profiles or people already followed", async () => {
    await actAs(db, carol);
    const { rows } = await db.query<{ username: string }>("select username from suggest_profiles(20)");
    const names = rows.map((r) => r.username);
    expect(names).not.toContain("dave");
    expect(names).not.toContain("carol");
    expect(names).not.toContain("alice"); // carol follows alice
    expect(names).toContain("bob");
    await actAs(db, "anon");
    const anon = await db.query<{ username: string }>("select username from suggest_profiles(20)");
    expect(anon.rows.map((r) => r.username)).not.toContain("carol");
  });
});

describe("explore feed", () => {
  it("shows only public posts, even to followers", async () => {
    const followersOnly = await post(alice, "Explore followers-only check", { visibility: "followers" });
    const publicPost = await post(alice, "Explore public check");
    const ids = (await feed(carol, "explore")).map((r) => r.id);
    expect(ids).toContain(publicPost);
    expect(ids).not.toContain(followersOnly);
    expect((await feed(carol, "latest")).map((r) => r.id)).toContain(followersOnly);
  });
});

import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { books, verseCount } from "@/lib/bible/books";
import { bibleLimits, highlightColors, preferenceRange, progressStatuses, readingThemes } from "@/lib/bible/constants";
import { translations } from "@/lib/bible/translations";
import { actAs, attempt, createDatabase, createUser, type Db } from "./harness";

/**
 * Phase 5 policy tests, run as the real database roles. The writes are the
 * statements PostgREST generates for the app (INSERT … ON CONFLICT DO UPDATE
 * that assigns every column sent).
 */

let db: Db;
let alice: string;
let bob: string;
let admin: string;

const upserts = {
  user_bible_preferences: {
    columns: ["translation_id", "font_size", "line_spacing", "reading_width", "reading_theme"],
    conflict: "user_id",
    values: ["web", 3, 1, 2, "dark"],
    change: ["web", 4, 2, 0, "sepia"],
  },
  user_bible_bookmarks: {
    columns: ["translation_id", "book_id", "chapter_number", "verse_number"],
    conflict: "user_id,book_id,chapter_number,verse_number",
    values: ["web", "JHN", 3, 16],
    change: ["web", "JHN", 3, 16],
  },
  user_bible_highlights: {
    columns: ["translation_id", "book_id", "chapter_number", "verse_number", "color"],
    conflict: "user_id,book_id,chapter_number,verse_number",
    values: ["web", "JHN", 3, 16, "yellow"],
    change: ["web", "JHN", 3, 16, "blue"],
  },
  user_bible_reading_history: {
    columns: ["translation_id", "book_id", "chapter_number"],
    conflict: "user_id,book_id,chapter_number",
    values: ["web", "JHN", 3],
    change: ["web", "JHN", 3],
  },
  user_bible_reading_progress: {
    columns: ["book_id", "chapter_number", "status"],
    conflict: "user_id,book_id,chapter_number",
    values: ["JHN", 3, "read"],
    change: ["JHN", 3, "completed"],
  },
} as const;
type Upsertable = keyof typeof upserts;
const privateTables = [...(Object.keys(upserts) as Upsertable[]), "user_bible_notes"] as const;

function upsert(table: Upsertable, owner: string, values: readonly unknown[] = upserts[table].values) {
  const { columns, conflict } = upserts[table];
  const all = ["user_id", ...columns];
  return attempt(
    db,
    `insert into ${table} (${all.join(", ")}) values (${all.map((_, i) => `$${i + 1}`).join(", ")})
     on conflict (${conflict}) do update set ${all.map((c) => `${c} = excluded.${c}`).join(", ")} returning *`,
    [owner, ...values],
  );
}

const addNote = (owner: string, content: string, at: [string, number, number | null] = ["JHN", 3, 16], title = "") =>
  attempt(
    db,
    `insert into user_bible_notes (user_id, book_id, chapter_number, verse_number, title, content)
     values ($1, $2, $3, $4, $5, $6) returning id, updated_at`,
    [owner, ...at, title, content],
  );

const count = async (table: string) =>
  (await db.query<{ n: number }>(`select count(*)::int as n from ${table}`)).rows[0].n;

beforeAll(async () => {
  db = await createDatabase();
  alice = await createUser(db, "alice@example.test", { full_name: "Alice" });
  bob = await createUser(db, "bob@example.test", { full_name: "Bob" });
  admin = await createUser(db, "admin@example.test", { full_name: "Admin" });
  await actAs(db, "owner");
  await db.query("insert into user_roles (user_id, role) values ($1, 'admin') on conflict do nothing", [admin]);
});

afterEach(async () => {
  await actAs(db, "owner");
  for (const table of privateTables) await db.exec(`delete from ${table}`);
});

/** Give someone one row in every private table. */
async function fill(user: string) {
  await actAs(db, user);
  for (const table of Object.keys(upserts) as Upsertable[]) expect((await upsert(table, user)).ok, table).toBe(true);
  expect((await addNote(user, "My private note")).ok).toBe(true);
}

describe("public Bible data", () => {
  it("is seeded exactly like the app's canon and registry", async () => {
    await actAs(db, "anon");
    const { rows } = await db.query<{ id: string; name: string; testament: string; chapter_count: number; verse_counts: number[] }>(
      "select * from bible_books order by book_order",
    );
    expect(rows.map((r) => [r.id, r.name, r.testament, r.verse_counts])).toEqual(
      books.map((b) => [b.id, b.name, b.testament, Array.from({ length: b.chapters }, (_, i) => verseCount(b.id, i + 1))]),
    );
    const seeded = await db.query<{ id: string; abbreviation: string; license_information: string }>("select * from bible_translations");
    expect(seeded.rows.map((r) => [r.id, r.abbreviation, r.license_information])).toEqual(
      translations.filter((t) => t.status === "active").map((t) => [t.id, t.abbreviation, t.license]),
    );
  });

  it("cannot be changed by visitors or members", async () => {
    for (const who of ["anon", alice]) {
      await actAs(db, who);
      expect((await attempt(db, "update bible_translations set is_active = false")).ok).toBe(false);
      expect((await attempt(db, "delete from bible_books")).ok).toBe(false);
    }
  });

  it("hides translations that are not cleared and refuses to save with them", async () => {
    await actAs(db, "owner");
    await db.exec(`insert into bible_translations (id, name, abbreviation, language_code, license_information, attribution_text, provider)
      values ('tst', 'Test', 'TST', 'en', 'Pending', 'Test', 'bundled')`);
    await actAs(db, alice);
    expect((await db.query("select 1 from bible_translations where id = 'tst'")).rows).toHaveLength(0);
    expect((await upsert("user_bible_bookmarks", alice, ["tst", "JHN", 3, 16])).ok).toBe(false);
    expect((await upsert("user_bible_preferences", alice, ["tst", 2, 1, 1, "light"])).ok).toBe(false);
    await actAs(db, "owner");
    await db.exec("delete from bible_translations where id = 'tst'");
  });

  it("uses the same values as the app", async () => {
    const enums = async (name: string) =>
      (await db.query<{ v: string }>(`select unnest(enum_range(null::${name}))::text as v`)).rows.map((r) => r.v);
    expect(await enums("bible_highlight_color")).toEqual([...highlightColors]);
    expect(await enums("bible_progress_status")).toEqual([...progressStatuses]);
    expect(await enums("bible_reading_theme")).toEqual([...readingThemes]);
  });
});

describe("a member's own data", () => {
  it.each(Object.keys(upserts) as Upsertable[])("%s: create, change without duplicating, delete", async (table) => {
    await actAs(db, alice);
    expect((await upsert(table, alice)).ok).toBe(true);
    const changed = await upsert(table, alice, upserts[table].change);
    expect(changed.ok).toBe(true);
    expect(await count(table)).toBe(1);
    expect((await attempt(db, `delete from ${table} where user_id = $1`, [alice])).ok).toBe(true);
    expect(await count(table)).toBe(0);
  });

  it("creates, edits and deletes notes on a verse or a chapter", async () => {
    await actAs(db, alice);
    const verse = await addNote(alice, "On a verse");
    expect(verse.ok && (await addNote(alice, "On a chapter", ["PSA", 23, null])).ok).toBe(true);
    const { id } = (verse as { rows: { id: string }[] }).rows[0];
    expect(await attempt(db, "update user_bible_notes set title = 'T', content = 'Edited' where id = $1", [id])).toMatchObject({ ok: true, affected: 1 });
    // A note stays where it was written.
    expect((await attempt(db, "update user_bible_notes set book_id = 'GEN' where id = $1", [id])).ok).toBe(false);
    await attempt(db, "delete from user_bible_notes where id = $1", [id]);
    expect(await count("user_bible_notes")).toBe(1);
  });

  it("keeps the label when a verse is bookmarked again", async () => {
    await actAs(db, alice);
    await upsert("user_bible_bookmarks", alice);
    await db.exec("update user_bible_bookmarks set label = 'Hope'");
    await upsert("user_bible_bookmarks", alice);
    expect((await db.query("select label from user_bible_bookmarks")).rows).toEqual([{ label: "Hope" }]);
  });

  it("enforces the limits used by the app", async () => {
    await actAs(db, alice);
    expect((await addNote(alice, "x".repeat(bibleLimits.noteContent))).ok).toBe(true);
    expect((await addNote(alice, "x".repeat(bibleLimits.noteContent + 1))).ok).toBe(false);
    expect((await addNote(alice, "   ")).ok).toBe(false);
    expect((await addNote(alice, "x", ["JHN", 3, 16], "t".repeat(bibleLimits.noteTitle + 1))).ok).toBe(false);
    const { fontSize, lineSpacing, width } = preferenceRange;
    expect((await upsert("user_bible_preferences", alice, ["web", fontSize.max, lineSpacing.max, width.max, "dark"])).ok).toBe(true);
    expect((await upsert("user_bible_preferences", alice, ["web", fontSize.max + 1, 1, 1, "dark"])).ok).toBe(false);
  });

  it("rejects references that do not exist", async () => {
    await actAs(db, alice);
    for (const at of [["JHN", 22, 1], ["PSA", 23, 7], ["JHN", 3, 0], ["JHN", 0, 1], ["XXX", 1, 1]]) {
      const result = await upsert("user_bible_bookmarks", alice, ["web", ...at]);
      expect(result, at.join(" ")).toMatchObject({ ok: false, error: expect.stringContaining("oic:invalid_reference") });
    }
    expect((await upsert("user_bible_reading_history", alice, ["web", "JUD", 2])).ok).toBe(false);
    expect((await upsert("user_bible_reading_progress", alice, ["JUD", 2, "read"])).ok).toBe(false);
  });
});

describe("privacy between members", () => {
  it("shows nobody else a member's data: not members, not admins, not visitors", async () => {
    await fill(alice);
    for (const who of [bob, admin]) {
      await actAs(db, who);
      for (const table of privateTables) expect(await count(table), table).toBe(0);
      expect((await db.query("select * from search_bible_notes('private')")).rows).toHaveLength(0);
      expect((await db.query("select * from bible_reading_summary()")).rows).toHaveLength(0);
      expect((await db.query("select * from bible_saved_counts()")).rows).toHaveLength(0);
    }
    await actAs(db, "anon");
    for (const table of privateTables) expect((await attempt(db, `select * from ${table}`)).ok, table).toBe(false);
    for (const fn of ["search_bible_notes()", "bible_reading_summary()", "bible_saved_counts()"]) {
      expect((await attempt(db, `select * from ${fn}`)).ok, fn).toBe(false);
    }
  });

  it("lets nobody change or delete another member's data", async () => {
    await fill(alice);
    const changes: Record<(typeof privateTables)[number], string> = {
      user_bible_preferences: "font_size = 0",
      user_bible_bookmarks: "label = 'Hacked'",
      user_bible_highlights: "color = 'pink'",
      user_bible_reading_history: "translation_id = 'web'",
      user_bible_reading_progress: "status = 'completed'",
      user_bible_notes: "content = 'Hacked'",
    };
    for (const who of [bob, admin]) {
      await actAs(db, who);
      for (const table of privateTables) {
        expect(await attempt(db, `update ${table} set ${changes[table]}`), table).toMatchObject({ affected: 0 });
        expect(await attempt(db, `delete from ${table}`), table).toMatchObject({ affected: 0 });
      }
    }
    await actAs(db, alice);
    for (const table of privateTables) expect(await count(table), table).toBe(1);
    expect((await db.query("select content from user_bible_notes")).rows).toEqual([{ content: "My private note" }]);
  });

  it("stops members from writing as someone else or giving rows away", async () => {
    await actAs(db, bob);
    for (const table of Object.keys(upserts) as Upsertable[]) expect((await upsert(table, alice)).ok, table).toBe(false);
    expect((await addNote(alice, "Forged")).ok).toBe(false);
    await fill(bob);
    for (const table of privateTables) {
      expect((await attempt(db, `update ${table} set user_id = $1`, [alice])).ok, table).toBe(false);
    }
  });

  it("lets visitors write nothing", async () => {
    await actAs(db, "anon");
    for (const table of Object.keys(upserts) as Upsertable[]) expect((await upsert(table, alice)).ok, table).toBe(false);
    expect((await addNote(alice, "Forged")).ok).toBe(false);
  });

  it("deletes everything with the account", async () => {
    const id = await createUser(db, "leaving@example.test", { full_name: "Leaving" });
    await fill(id);
    await actAs(db, "owner");
    await db.query("delete from auth.users where id = $1", [id]);
    for (const table of privateTables) expect(await count(table), table).toBe(0);
  });
});

describe("history and progress", () => {
  it("never counts an opened chapter as read", async () => {
    await actAs(db, alice);
    await upsert("user_bible_reading_history", alice);
    expect(await count("user_bible_reading_progress")).toBe(0);
    expect((await db.query("select * from bible_reading_summary()")).rows).toMatchObject([
      { book_id: "JHN", opened: 1, read: 0, completed: 0 },
    ]);
  });

  it("sets completion and opening times itself", async () => {
    await actAs(db, alice);
    const completedAt = async () =>
      (await db.query<{ completed_at: Date | null }>("select completed_at from user_bible_reading_progress")).rows[0].completed_at;
    await upsert("user_bible_reading_progress", alice);
    expect(await completedAt()).toBeNull();
    await upsert("user_bible_reading_progress", alice, ["JHN", 3, "completed"]);
    expect(await completedAt()).not.toBeNull();
    await upsert("user_bible_reading_progress", alice, ["JHN", 3, "read"]);
    expect(await completedAt()).toBeNull();
    expect((await attempt(db, "update user_bible_reading_progress set completed_at = now()")).ok).toBe(false);
    await upsert("user_bible_reading_history", alice);
    expect((await attempt(db, "update user_bible_reading_history set last_opened_at = '2000-01-01'")).ok).toBe(false);
  });

  it("summarises per book in Bible order", async () => {
    await actAs(db, alice);
    await upsert("user_bible_reading_history", alice, ["web", "JHN", 1]);
    await upsert("user_bible_reading_history", alice, ["web", "GEN", 1]);
    await upsert("user_bible_reading_history", alice, ["web", "GEN", 2]);
    await upsert("user_bible_reading_progress", alice, ["GEN", 1, "completed"]);
    await upsert("user_bible_reading_progress", alice, ["PSA", 1, "read"]);
    expect((await db.query("select * from bible_reading_summary()")).rows).toMatchObject([
      { book_id: "GEN", opened: 2, read: 0, completed: 1 },
      { book_id: "PSA", opened: 0, read: 1, completed: 0, last_opened_at: null },
      { book_id: "JHN", opened: 1, read: 0, completed: 0 },
    ]);
  });
});

describe("note search", () => {
  it("filters by words and book, and treats the query as plain text", async () => {
    await actAs(db, alice);
    await addNote(alice, "God is faithful, 100% sure", ["PSA", 23, 1], "Shepherd");
    await addNote(alice, "Born again", ["JHN", 3, 3]);
    const find = async (q: string | null, book: string | null = null) =>
      (await db.query<{ content: string }>("select * from search_bible_notes($1, $2)", [q, book])).rows.map((r) => r.content);
    expect(await find(null)).toHaveLength(2);
    expect(await find("FAITHFUL")).toEqual(["God is faithful, 100% sure"]);
    expect(await find("shepherd")).toHaveLength(1);
    expect(await find("100%")).toHaveLength(1);
    expect(await find("%")).toHaveLength(1);
    expect(await find("_")).toHaveLength(0);
    expect(await find("' or true --")).toHaveLength(0);
    expect(await find(null, "JHN")).toEqual(["Born again"]);
  });
});

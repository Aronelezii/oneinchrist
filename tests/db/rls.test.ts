import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { actAs, attempt, createDatabase, createUser, type Db } from "./harness";

let db: Db;
let alice: string;
let bob: string;

beforeAll(async () => {
  db = await createDatabase();
  alice = await createUser(db, "alice@example.test", {
    full_name: "Alice Example",
    accepted_terms: "true",
    accepted_privacy: "true",
    preferred_language: "sv",
    // Attempted privilege escalation through sign-up metadata:
    role: "super_admin",
  });
  bob = await createUser(db, "bob@example.test", { full_name: "Bob Example" });

  await actAs(db, "owner");
  await db.query("update profiles set username = 'alice', bio = 'Alice bio', country = 'SE', city = 'Uppsala' where id = $1", [alice]);
  await db.query("update profiles set username = 'bob', bio = 'Bob bio', country = 'DE' where id = $1", [bob]);
});

afterEach(async () => {
  await actAs(db, "owner");
});

describe("account bootstrap", () => {
  it("creates a profile, settings and the member role for every new user", async () => {
    const { rows } = await db.query<{
      full_name: string;
      language: string;
      visibility: string;
      terms: boolean;
      roles: string[];
    }>(
      `select p.full_name, s.preferred_language as language, s.profile_visibility as visibility,
              p.terms_accepted_at is not null as terms,
              array(select role::text from user_roles r where r.user_id = p.id) as roles
         from profiles p join user_settings s on s.user_id = p.id where p.id = $1`,
      [alice],
    );
    expect(rows[0]).toEqual({
      full_name: "Alice Example",
      language: "sv",
      visibility: "members",
      terms: true,
      roles: ["member"],
    });
  });

  it("ignores roles supplied in sign-up metadata", async () => {
    const { rows } = await db.query("select role from user_roles where user_id = $1", [alice]);
    expect(rows).toEqual([{ role: "member" }]);
  });

  it("falls back safely when metadata is missing or invalid", async () => {
    const id = await createUser(db, "carol@example.test", { preferred_language: "xx" });
    const { rows } = await db.query<{ full_name: string; preferred_language: string }>(
      "select full_name, preferred_language from profiles join user_settings on user_id = id where id = $1",
      [id],
    );
    expect(rows[0]).toEqual({ full_name: "Member", preferred_language: "en" });
  });
});

describe("profiles", () => {
  it("lets users read their own profile but not anyone else's", async () => {
    await actAs(db, alice);
    const { rows } = await db.query<{ id: string }>("select id from profiles");
    expect(rows.map((r) => r.id)).toEqual([alice]);
  });

  it("lets users update their own profile", async () => {
    await actAs(db, alice);
    const result = await attempt(db, "update profiles set bio = 'Updated' where id = $1", [alice]);
    expect(result).toMatchObject({ ok: true, affected: 1 });
  });

  it("does not let users modify another user's profile", async () => {
    await actAs(db, alice);
    const result = await attempt(db, "update profiles set first_name = 'Hacked' where id = $1", [bob]);
    expect(result).toMatchObject({ ok: true, affected: 0 });
    await actAs(db, "owner");
    const { rows } = await db.query("select full_name from profiles where id = $1", [bob]);
    expect(rows[0]).toEqual({ full_name: "Bob Example" });
  });

  it("does not let users change protected columns", async () => {
    await actAs(db, alice);
    for (const sql of [
      "update profiles set id = gen_random_uuid() where id = $1",
      "update profiles set created_at = now() - interval '10 years' where id = $1",
      "update profiles set terms_accepted_at = null where id = $1",
    ]) {
      const result = await attempt(db, sql, [alice]);
      expect(result.ok, sql).toBe(false);
    }
  });

  it("does not let users create or delete profiles directly", async () => {
    await actAs(db, alice);
    expect((await attempt(db, "insert into profiles (id, full_name) values (gen_random_uuid(), 'x')")).ok).toBe(false);
    expect((await attempt(db, "delete from profiles where id = $1", [alice])).ok).toBe(false);
  });

  it("gives anonymous visitors no direct table access", async () => {
    await actAs(db, "anon");
    for (const table of ["profiles", "user_settings", "user_roles", "notifications"]) {
      expect((await attempt(db, `select * from ${table}`)).ok, table).toBe(false);
    }
  });
});

describe("usernames", () => {
  it("enforces uniqueness", async () => {
    await actAs(db, bob);
    const result = await attempt(db, "update profiles set username = 'alice' where id = $1", [bob]);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toMatch(/unique|duplicate/i);
  });

  it("rejects invalid formats and reserved names", async () => {
    await actAs(db, bob);
    for (const name of ["Bob", "b", "_bob", "bob_", "bob-smith", "admin", "oneinchrist", "a".repeat(31)]) {
      expect((await attempt(db, "update profiles set username = $2 where id = $1", [bob, name])).ok, name).toBe(false);
    }
  });

  it("reports availability without counting the caller's own username", async () => {
    await actAs(db, alice);
    const check = async (name: string) =>
      (await db.query<{ ok: boolean }>("select username_available($1) as ok", [name])).rows[0].ok;
    expect(await check("alice")).toBe(true);
    expect(await check("bob")).toBe(false);
    expect(await check("admin")).toBe(false);
    expect(await check("new_name")).toBe(true);
  });

  it("is not callable by anonymous visitors", async () => {
    await actAs(db, "anon");
    expect((await attempt(db, "select username_available('anything')")).ok).toBe(false);
  });
});

describe("avatar paths", () => {
  it("only accepts paths inside the owner's own folder", async () => {
    await actAs(db, alice);
    const own = await attempt(db, "update profiles set avatar_path = $2 where id = $1", [alice, `${alice}/abcdefgh12.webp`]);
    expect(own.ok).toBe(true);
    for (const value of [`${bob}/abcdefgh12.webp`, `${alice}/../x/abcdefgh12.webp`, `${alice}/abcdefgh12.svg`, "https://example.test/a.png"]) {
      expect((await attempt(db, "update profiles set avatar_path = $2 where id = $1", [alice, value])).ok, value).toBe(false);
    }
  });
});

describe("user settings", () => {
  it("are private to their owner", async () => {
    await actAs(db, alice);
    const { rows } = await db.query<{ user_id: string }>("select user_id from user_settings");
    expect(rows.map((r) => r.user_id)).toEqual([alice]);
    const result = await attempt(db, "update user_settings set profile_visibility = 'public' where user_id = $1", [bob]);
    expect(result).toMatchObject({ ok: true, affected: 0 });
  });

  it("validate languages and interests", async () => {
    await actAs(db, alice);
    expect((await attempt(db, "update user_settings set preferred_language = 'xx' where user_id = $1", [alice])).ok).toBe(false);
    expect((await attempt(db, "update user_settings set interests = '{prayer,astrology}' where user_id = $1", [alice])).ok).toBe(false);
    expect((await attempt(db, "update user_settings set interests = '{prayer,bible_study}' where user_id = $1", [alice])).ok).toBe(true);
  });
});

describe("roles", () => {
  it("cannot be inserted, changed or deleted directly by users", async () => {
    await actAs(db, alice);
    expect((await attempt(db, "insert into user_roles (user_id, role) values ($1, 'admin')", [alice])).ok).toBe(false);
    expect((await attempt(db, "update user_roles set role = 'admin' where user_id = $1", [alice])).ok).toBe(false);
    expect((await attempt(db, "delete from user_roles where user_id = $1", [alice])).ok).toBe(false);
  });

  it("cannot be self-assigned through the role function", async () => {
    await actAs(db, alice);
    const result = await attempt(db, "select set_user_role($1, 'admin', true)", [alice]);
    expect(result.ok).toBe(false);
  });

  it("cannot be granted to others by ordinary members", async () => {
    await actAs(db, alice);
    const result = await attempt(db, "select set_user_role($1, 'moderator', true)", [bob]);
    expect(result.ok).toBe(false);
  });

  it("follows the admin hierarchy", async () => {
    const admin = await createUser(db, "admin@example.test", { full_name: "Admin" });
    const superAdmin = await createUser(db, "super@example.test", { full_name: "Super" });
    await actAs(db, "owner");
    await db.query("insert into user_roles (user_id, role) values ($1, 'admin'), ($2, 'super_admin')", [admin, superAdmin]);

    await actAs(db, admin);
    expect((await attempt(db, "select set_user_role($1, 'moderator', true)", [bob])).ok).toBe(true);
    expect((await attempt(db, "select set_user_role($1, 'admin', true)", [bob])).ok).toBe(false);
    expect((await attempt(db, "select set_user_role($1, 'admin', false)", [admin])).ok).toBe(false);
    expect((await attempt(db, "select set_user_role($1, 'member', false)", [bob])).ok).toBe(false);

    await actAs(db, superAdmin);
    expect((await attempt(db, "select set_user_role($1, 'admin', true)", [bob])).ok).toBe(true);
    expect((await attempt(db, "select set_user_role($1, 'admin', false)", [bob])).ok).toBe(true);

    await actAs(db, "owner");
    const { rows } = await db.query<{ role: string; granted_by: string }>(
      "select role, granted_by from user_roles where user_id = $1 order by role",
      [bob],
    );
    expect(rows).toEqual([
      { role: "member", granted_by: null },
      { role: "moderator", granted_by: admin },
    ]);
  });

  it("are visible to their owner only, unless the reader is staff", async () => {
    await actAs(db, alice);
    const { rows } = await db.query<{ user_id: string }>("select distinct user_id from user_roles");
    expect(rows.map((r) => r.user_id)).toEqual([alice]);
    // Bob was made a moderator above, so he can see every account's roles.
    await actAs(db, bob);
    const staff = await db.query<{ n: number }>("select count(distinct user_id)::int as n from user_roles");
    expect(staff.rows[0].n).toBeGreaterThan(1);
  });
});

describe("public profile visibility", () => {
  const view = async (who: string | "anon", username: string) => {
    await actAs(db, who);
    const { rows } = await db.query<Record<string, unknown>>("select * from get_public_profile($1)", [username]);
    return rows[0];
  };
  const setBob = async (settings: string) => {
    await actAs(db, "owner");
    await db.query(`update user_settings set ${settings} where user_id = $1`, [bob]);
  };

  it("hides members-only profiles from anonymous visitors", async () => {
    await setBob("profile_visibility = 'members', show_bio = true, show_country = true");
    expect(await view("anon", "bob")).toBeUndefined();
    expect(await view(alice, "bob")).toMatchObject({ username: "bob", bio: "Bob bio", is_owner: false });
  });

  it("hides private profiles from everyone except the owner", async () => {
    await setBob("profile_visibility = 'private'");
    expect(await view("anon", "bob")).toBeUndefined();
    expect(await view(alice, "bob")).toBeUndefined();
    expect(await view(bob, "bob")).toMatchObject({ username: "bob", is_owner: true });
  });

  it("shows public profiles to everyone, respecting field settings", async () => {
    await setBob("profile_visibility = 'public', show_bio = false, show_country = false, discoverable = false");
    const anonView = await view("anon", "bob");
    expect(anonView).toMatchObject({ username: "bob", full_name: "Bob Example", bio: null, country: null, indexable: false });
    const ownerView = await view(bob, "BOB");
    expect(ownerView).toMatchObject({ bio: "Bob bio", country: "DE", is_owner: true });
  });

  it("marks only discoverable public profiles as indexable", async () => {
    await setBob("profile_visibility = 'public', discoverable = true");
    expect(await view("anon", "bob")).toMatchObject({ indexable: true });
    await setBob("profile_visibility = 'members', discoverable = true");
    expect(await view(alice, "bob")).toMatchObject({ indexable: false });
  });

  it("never returns email addresses", async () => {
    await setBob("profile_visibility = 'public'");
    const row = await view("anon", "bob");
    expect(Object.keys(row ?? {})).not.toContain("email");
    expect(JSON.stringify(row)).not.toContain("@example.test");
  });
});

describe("avatar storage", () => {
  const upload = (name: string) =>
    attempt(db, "insert into storage.objects (bucket_id, name) values ('avatars', $1)", [name]);

  it("is configured with size and type limits", async () => {
    const { rows } = await db.query("select public, file_size_limit, allowed_mime_types from storage.buckets where id = 'avatars'");
    expect(rows[0]).toEqual({
      public: true,
      file_size_limit: 2097152,
      allowed_mime_types: ["image/jpeg", "image/png", "image/webp"],
    });
  });

  it("only allows uploads into the user's own folder with image extensions", async () => {
    await actAs(db, alice);
    expect((await upload(`${alice}/photo1234.webp`)).ok).toBe(true);
    expect((await upload(`${bob}/photo1234.webp`)).ok).toBe(false);
    expect((await upload(`${alice}/nested/photo1234.webp`)).ok).toBe(false);
    expect((await upload(`${alice}/script.html`)).ok).toBe(false);
    expect((await upload("photo1234.webp")).ok).toBe(false);
  });

  it("does not let users delete other users' files", async () => {
    await actAs(db, bob);
    expect((await upload(`${bob}/bobphoto1.png`)).ok).toBe(true);
    await actAs(db, alice);
    const result = await attempt(db, "delete from storage.objects where name like $1", [`${bob}/%`]);
    expect(result).toMatchObject({ ok: true, affected: 0 });
  });
});

describe("notifications", () => {
  it("cannot be created by users", async () => {
    await actAs(db, alice);
    const result = await attempt(db, "insert into notifications (user_id, type, title) values ($1, 'system.test', 'Hi')", [alice]);
    expect(result.ok).toBe(false);
  });

  it("are private and only the read state can be changed", async () => {
    await actAs(db, "owner");
    await db.query(
      "insert into notifications (user_id, type, title, link) values ($1, 'account.welcome', 'Welcome', '/dashboard'), ($2, 'account.welcome', 'Welcome', '/dashboard')",
      [alice, bob],
    );
    await actAs(db, alice);
    const { rows } = await db.query<{ user_id: string }>("select user_id from notifications");
    expect(rows.map((r) => r.user_id)).toEqual([alice]);
    expect((await attempt(db, "update notifications set is_read = true, read_at = now() where user_id = $1", [alice]))).toMatchObject({ ok: true, affected: 1 });
    expect((await attempt(db, "update notifications set title = 'Changed'")).ok).toBe(false);
    expect((await attempt(db, "update notifications set is_read = true where user_id = $1", [bob]))).toMatchObject({ ok: true, affected: 0 });
  });

  it("reject external links", async () => {
    await actAs(db, "owner");
    for (const link of ["https://evil.test", "//evil.test", "/\\evil.test"]) {
      expect((await attempt(db, "insert into notifications (user_id, type, title, link) values ($1, 'x.y', 't', $2)", [alice, link])).ok, link).toBe(false);
    }
  });
});

describe("account deletion", () => {
  it("removes all of the user's rows when the auth account is deleted", async () => {
    const id = await createUser(db, "leaving@example.test", { full_name: "Leaving" });
    await actAs(db, "owner");
    await db.query("insert into notifications (user_id, type, title) values ($1, 'x.y', 'bye')", [id]);
    await db.query("delete from auth.users where id = $1", [id]);
    for (const [table, column] of [
      ["profiles", "id"],
      ["user_settings", "user_id"],
      ["user_roles", "user_id"],
      ["notifications", "user_id"],
    ]) {
      const { rows } = await db.query<{ n: number }>(`select count(*)::int as n from ${table} where ${column} = $1`, [id]);
      expect(rows[0].n, table).toBe(0);
    }
  });
});

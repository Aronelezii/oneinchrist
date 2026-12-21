import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { actAs, attempt, createDatabase, createUser, type Db } from "./harness";

let db: Db;
let dana: string;
let erik: string;

beforeAll(async () => {
  db = await createDatabase();
  dana = await createUser(db, "dana@example.test", {
    first_name: "  Dana ",
    last_name: "Krasniqi",
    timezone: "Europe/Tirane",
    preferred_language: "sq",
    // Attempted escalation through sign-up metadata:
    account_status: "active",
    role: "admin",
  });
  erik = await createUser(db, "erik@example.test", { first_name: "Erik", last_name: "Lund" });
});

afterEach(async () => {
  await actAs(db, "owner");
});

type Identity = { first_name: string; last_name: string | null; full_name: string; timezone: string; account_status: string };
const identity = async (id: string) =>
  (
    await db.query<Identity>(
      "select first_name, last_name, full_name, timezone, account_status::text from profiles where id = $1",
      [id],
    )
  ).rows[0];

describe("profile creation at sign-up", () => {
  it("stores first and last name, derives the display name and keeps the time zone", async () => {
    expect(await identity(dana)).toEqual({
      first_name: "Dana",
      last_name: "Krasniqi",
      full_name: "Dana Krasniqi",
      timezone: "Europe/Tirane",
      account_status: "active",
    });
    const { rows } = await db.query("select role from user_roles where user_id = $1", [dana]);
    expect(rows).toEqual([{ role: "member" }]);
  });

  it("accepts the older full_name metadata", async () => {
    const id = await createUser(db, "legacy@example.test", { full_name: "Anna Maria Berg" });
    expect(await identity(id)).toMatchObject({ first_name: "Anna", last_name: "Maria Berg", full_name: "Anna Maria Berg" });
  });

  it("falls back to UTC for an unknown time zone and to 'Member' for a missing name", async () => {
    const id = await createUser(db, "blank@example.test", { timezone: "Mars/Olympus" });
    expect(await identity(id)).toMatchObject({ first_name: "Member", last_name: null, timezone: "UTC" });
  });
});

describe("profile updates under Row Level Security", () => {
  it("lets the owner change their names and time zone", async () => {
    await actAs(db, erik);
    const result = await attempt(db, "update profiles set first_name = 'Erik', last_name = 'Lundqvist', timezone = 'Europe/Stockholm' where id = $1", [erik]);
    expect(result).toMatchObject({ ok: true, affected: 1 });
    await actAs(db, "owner");
    expect(await identity(erik)).toMatchObject({ full_name: "Erik Lundqvist", timezone: "Europe/Stockholm" });
  });

  it("rejects an invalid time zone and an empty first name", async () => {
    await actAs(db, erik);
    expect((await attempt(db, "update profiles set timezone = 'Nowhere/City' where id = $1", [erik])).ok).toBe(false);
    expect((await attempt(db, "update profiles set first_name = '   ' where id = $1", [erik])).ok).toBe(false);
  });

  it("does not let users write the display name or their account status", async () => {
    await actAs(db, erik);
    const name = await attempt(db, "update profiles set full_name = 'Official Support' where id = $1", [erik]);
    expect(name.ok).toBe(false);
    const status = await attempt(db, "update profiles set account_status = 'active' where id = $1", [erik]);
    expect(status.ok).toBe(false);
  });

  it("does not let users read or change someone else's profile row", async () => {
    await actAs(db, erik);
    const read = await attempt(db, "select first_name from profiles where id = $1", [dana]);
    expect(read).toMatchObject({ ok: true, rows: [] });
    const write = await attempt(db, "update profiles set first_name = 'Hacked' where id = $1", [dana]);
    expect(write).toMatchObject({ ok: true, affected: 0 });
    await actAs(db, "owner");
    expect((await identity(dana)).first_name).toBe("Dana");
  });

  it("gives anonymous visitors no access to profile rows", async () => {
    await actAs(db, "anon");
    expect((await attempt(db, "select * from profiles")).ok).toBe(false);
    expect((await attempt(db, "update profiles set first_name = 'X'")).ok).toBe(false);
  });
});

import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pg_trgm } from "@electric-sql/pglite/contrib/pg_trgm";

const root = path.resolve(__dirname, "../..");

/** A fresh in-process Postgres with the Supabase stub and all migrations applied. */
export async function createDatabase() {
  const db = new PGlite({ extensions: { pg_trgm } });
  await db.exec(fs.readFileSync(path.join(root, "supabase/tests/supabase-stub.sql"), "utf8"));
  const dir = path.join(root, "supabase/migrations");
  for (const file of fs.readdirSync(dir).sort()) {
    await db.exec(fs.readFileSync(path.join(dir, file), "utf8"));
  }
  return db;
}

export type Db = Awaited<ReturnType<typeof createDatabase>>;

/** Create an auth user (as the auth service would) and return its id. */
export async function createUser(db: Db, email: string, metadata: Record<string, unknown> = {}) {
  await db.exec("reset role; select set_config('request.jwt.claim.sub', '', false);");
  const { rows } = await db.query<{ id: string }>(
    "insert into auth.users (email, raw_user_meta_data, email_confirmed_at) values ($1, $2, now()) returning id",
    [email, JSON.stringify(metadata)],
  );
  return rows[0].id;
}

/** Run queries as a signed-in user, as an anonymous visitor, or as the database owner. */
export async function actAs(db: Db, who: string | "anon" | "owner") {
  await db.exec("reset role;");
  if (who === "owner") {
    await db.exec("select set_config('request.jwt.claim.sub', '', false);");
    return;
  }
  if (who === "anon") {
    await db.exec("select set_config('request.jwt.claim.sub', '', false); set role anon;");
    return;
  }
  await db.query("select set_config('request.jwt.claim.sub', $1, false)", [who]);
  await db.exec("set role authenticated;");
}

/** Resolve with the Postgres error message, or "ok" if the statement succeeded. */
export async function attempt(db: Db, sql: string, params: unknown[] = []) {
  try {
    const result = await db.query(sql, params);
    return { ok: true as const, affected: result.affectedRows ?? 0, rows: result.rows };
  } catch (error) {
    return { ok: false as const, error: (error as Error).message };
  }
}

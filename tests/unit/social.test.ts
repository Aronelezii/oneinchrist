import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { tokenize } from "@/lib/social/tokenize";
import { moderationActions, postCategories, postKinds, postVisibilities, reportReasons, socialLimits } from "@/lib/social/constants";
import {
  commentSchema,
  dbErrorKey,
  normalizeHashtag,
  postSchema,
  reportSchema,
} from "@/lib/social/validation";

const sql = readFileSync(join(process.cwd(), "supabase/migrations/20261214000100_social.sql"), "utf8");

function sqlEnum(name: string): string[] {
  const match = sql.match(new RegExp(`create type public\\.${name} as enum \\(([^;]+?)\\);`, "s"));
  if (!match) throw new Error(`enum ${name} not found`);
  return [...match[1].matchAll(/'([a-z_]+)'/g)].map((m) => m[1]);
}

describe("social constants match the database", () => {
  it("uses the same categories, visibilities, report reasons and actions", () => {
    expect([...postCategories].sort()).toEqual(sqlEnum("post_category").sort());
    expect([...postVisibilities].sort()).toEqual(sqlEnum("post_visibility").sort());
    expect([...reportReasons].sort()).toEqual(sqlEnum("report_reason").sort());
    expect([...moderationActions].sort()).toEqual(sqlEnum("moderation_action_type").sort());
    for (const kind of postKinds) expect(sqlEnum("post_type")).toContain(kind);
  });

  it("uses the same length limits", () => {
    expect(sql).toContain(`char_length(content) <= ${socialLimits.postMax}`);
    expect(sql).toContain(`char_length(btrim(content)) between 1 and ${socialLimits.commentMax}`);
  });
});

describe("post validation", () => {
  const base = { kind: "text", content: "Grace and peace", category: "faith", visibility: "public" };

  it("accepts a normal post", () => {
    expect(postSchema.safeParse(base).success).toBe(true);
  });

  it("rejects empty, too long, unknown category and unknown visibility", () => {
    expect(postSchema.safeParse({ ...base, content: "   " }).success).toBe(false);
    expect(postSchema.safeParse({ ...base, content: "a".repeat(socialLimits.postMax + 1) }).success).toBe(false);
    expect(postSchema.safeParse({ ...base, category: "politics" }).success).toBe(false);
    expect(postSchema.safeParse({ ...base, visibility: "everyone" }).success).toBe(false);
  });

  it("requires a reference for Bible verse posts", () => {
    expect(postSchema.safeParse({ ...base, kind: "bible_verse" }).success).toBe(false);
    expect(postSchema.safeParse({ ...base, kind: "bible_verse", verseReference: "John 3:16" }).success).toBe(true);
  });
});

describe("comment and report validation", () => {
  it("limits comments", () => {
    expect(commentSchema.safeParse({ postId: crypto.randomUUID(), content: "Amen" }).success).toBe(true);
    expect(commentSchema.safeParse({ postId: crypto.randomUUID(), content: "" }).success).toBe(false);
    expect(commentSchema.safeParse({ postId: "not-a-uuid", content: "Amen" }).success).toBe(false);
  });

  it("only accepts known report reasons", () => {
    const target = { targetType: "post", targetId: crypto.randomUUID() };
    expect(reportSchema.safeParse({ ...target, reason: "spam" }).success).toBe(true);
    expect(reportSchema.safeParse({ ...target, reason: "disagree" }).success).toBe(false);
  });
});

describe("helpers", () => {
  it("normalizes hashtags", () => {
    expect(normalizeHashtag("#Grace")).toBe("grace");
    expect(normalizeHashtag("bad tag!")).toBeNull();
  });

  it("maps database errors without leaking details", () => {
    expect(dbErrorKey({ message: "oic:rate_limited" })).toBe("rateLimited");
    expect(dbErrorKey({ code: "42501", message: "permission denied for table likes" })).toBe("forbidden");
    expect(dbErrorKey({ message: "something unexpected" })).toBe("generic");
  });

  it("links only hashtags and http(s) URLs in post text", () => {
    const tokens = tokenize("Read #John3 at https://example.org or javascript:alert(1)");
    expect(tokens.filter((t) => t.kind === "tag").map((t) => t.value)).toEqual(["John3"]);
    expect(tokens.filter((t) => t.kind === "url").map((t) => t.value)).toEqual(["https://example.org"]);
    expect(tokens.some((t) => t.kind === "url" && t.value.startsWith("javascript"))).toBe(false);
  });
});

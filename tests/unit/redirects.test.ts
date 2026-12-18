import { describe, expect, it } from "vitest";
import { isGuestOnlyPath, isProtectedPath, safeNextPath } from "@/lib/auth/redirects";

describe("safeNextPath", () => {
  it("keeps same-site relative paths, including query and hash", () => {
    expect(safeNextPath("/settings/privacy")).toBe("/settings/privacy");
    expect(safeNextPath("/u/maria?tab=about#top")).toBe("/u/maria?tab=about#top");
  });

  it.each([
    "https://evil.test",
    "//evil.test",
    "/\\evil.test",
    "\\\\evil.test",
    "javascript:alert(1)",
    "dashboard",
    "/\u0000",
    "",
    `/${"a".repeat(600)}`,
  ])("rejects %j", (value) => {
    expect(safeNextPath(value)).toBe("/dashboard");
  });

  it("keeps percent-encoded control characters inert (no header injection)", () => {
    const result = safeNextPath("/%0d%0aSet-Cookie:x");
    expect(result.startsWith("/")).toBe(true);
    expect(result).not.toMatch(/[\r\n]/);
  });

  it("rejects non-strings and uses the given fallback", () => {
    expect(safeNextPath(undefined)).toBe("/dashboard");
    expect(safeNextPath(["/profile"], "/onboarding")).toBe("/onboarding");
  });

  it("does not bounce back to guest-only pages", () => {
    expect(safeNextPath("/login")).toBe("/dashboard");
    expect(safeNextPath("/register?x=1")).toBe("/dashboard");
  });
});

describe("route classification", () => {
  it("protects account areas and their subpages", () => {
    for (const path of ["/dashboard", "/profile", "/settings", "/settings/security", "/onboarding"]) {
      expect(isProtectedPath(path)).toBe(true);
    }
  });

  it("protects personal Bible pages and keeps Scripture public", () => {
    for (const path of ["/bible/notes", "/bible/highlights", "/bible/bookmarks", "/bible/history", "/bible/progress"]) {
      expect(isProtectedPath(path)).toBe(true);
    }
    for (const path of ["/bible", "/bible/books", "/bible/search", "/bible/john", "/bible/john/3", "/bible/web/john/3", "/bible/translations"]) {
      expect(isProtectedPath(path)).toBe(false);
    }
  });

  it("protects private community pages", () => {
    for (const path of [
      "/community/create",
      "/community/bookmarks",
      "/community/following",
      "/notifications",
      "/admin/moderation",
      "/community/post/123/edit",
    ]) {
      expect(isProtectedPath(path)).toBe(true);
    }
  });

  it("keeps public community pages and member profiles open", () => {
    for (const path of [
      "/community",
      "/community/explore",
      "/community/hashtag/faith",
      "/community/post/123",
      "/community/guidelines",
      "/profile/maria",
      "/profile/maria/followers",
    ]) {
      expect(isProtectedPath(path)).toBe(false);
    }
  });

  it("leaves public pages and look-alike prefixes open", () => {
    for (const path of ["/", "/about", "/u/maria", "/profiles", "/settings-guide", "/login"]) {
      expect(isProtectedPath(path)).toBe(false);
    }
  });

  it("marks sign-in pages as guest-only but not password reset", () => {
    expect(isGuestOnlyPath("/login")).toBe(true);
    expect(isGuestOnlyPath("/register")).toBe(true);
    expect(isGuestOnlyPath("/forgot-password")).toBe(true);
    expect(isGuestOnlyPath("/reset-password")).toBe(false);
    expect(isGuestOnlyPath("/verify-email")).toBe(false);
  });
});

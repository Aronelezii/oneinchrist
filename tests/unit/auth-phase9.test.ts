import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { mergeMessages } from "@/i18n/merge-messages";
import { authErrorKey } from "@/lib/auth/errors";
import { timeZoneOptions } from "@/lib/account/timezones";
import { changeEmailSchema, isValidTimeZone, passwordStrength, registerSchema } from "@/lib/validation/auth";
import { personalInfoSchema } from "@/lib/validation/profile";

const messages = (locale: string) =>
  JSON.parse(readFileSync(join(__dirname, "../../src/messages", `${locale}.json`), "utf8")) as Record<string, unknown>;

/** Every leaf path in a message tree, with the ICU arguments it uses. */
function leaves(tree: unknown, prefix = ""): Map<string, string[]> {
  const out = new Map<string, string[]>();
  if (typeof tree === "string") {
    // {name} and {name, type}, but not the words of a plural branch: one {post}.
    const args = [...tree.matchAll(/(?<!(?:=\d+|zero|one|two|few|many|other) )\{(\w+)(?=[,}])/g)].map((m) => m[1]).sort();
    const tags = [...tree.matchAll(/<(\w+)>/g)].map((m) => `<${m[1]}>`).sort();
    out.set(prefix, [...args, ...tags]);
  } else if (Array.isArray(tree)) {
    out.set(prefix, [`array:${tree.length}`]);
  } else if (tree && typeof tree === "object") {
    for (const [key, value] of Object.entries(tree)) {
      for (const [path, args] of leaves(value, prefix ? `${prefix}.${key}` : key)) out.set(path, args);
    }
  }
  return out;
}

describe("translations", () => {
  const en = messages("en");
  for (const locale of ["sq", "sv"]) {
    it(`${locale} covers every message with the same arguments`, () => {
      expect(Object.fromEntries(leaves(messages(locale)))).toEqual(Object.fromEntries(leaves(en)));
    });
  }

  it("falls back to English for messages a translation does not have", () => {
    const partial = { Auth: messages("sv").Auth };
    const merged = mergeMessages(en, partial as typeof en) as Record<string, Record<string, Record<string, string>>>;
    expect(merged.Auth.login.title).toBe("Logga in");
    expect(merged.Home).toEqual(en.Home);
  });
});

describe("password strength", () => {
  it("scores longer, more varied passwords higher", () => {
    expect(passwordStrength("")).toBe(0);
    expect(passwordStrength("short1")).toBe(1);
    expect(passwordStrength("aaaaaaaaaa")).toBe(1);
    expect(passwordStrength("faithful2day")).toBe(2);
    expect(passwordStrength("faithful2day!")).toBe(3);
    expect(passwordStrength("grace and peace 2 you")).toBe(4);
  });
});

describe("time zones", () => {
  it("accepts IANA names and rejects anything else", () => {
    expect(isValidTimeZone("Europe/Tirane")).toBe(true);
    expect(isValidTimeZone("UTC")).toBe(true);
    expect(isValidTimeZone("Mars/Olympus")).toBe(false);
    expect(isValidTimeZone("")).toBe(false);
  });

  it("starts unknown sign-up time zones in UTC instead of blocking registration", () => {
    const base = {
      firstName: "Ana",
      lastName: "Berisha",
      email: "ana@example.com",
      password: "faithful2day",
      confirmPassword: "faithful2day",
      acceptTerms: true,
      acceptPrivacy: true,
    };
    expect(registerSchema.parse({ ...base, timezone: "Europe/Stockholm" }).timezone).toBe("Europe/Stockholm");
    expect(registerSchema.parse({ ...base, timezone: "<script>" }).timezone).toBe("UTC");
    expect(registerSchema.parse(base).timezone).toBe("UTC");
  });

  it("requires a valid time zone in account settings", () => {
    const base = { firstName: "Ana", lastName: "Berisha", preferredLanguage: "sq" };
    expect(personalInfoSchema.safeParse({ ...base, timezone: "Europe/Tirane" }).success).toBe(true);
    expect(personalInfoSchema.safeParse({ ...base, timezone: "Nowhere" }).success).toBe(false);
    expect(personalInfoSchema.safeParse({ ...base, timezone: "Europe/Tirane", preferredLanguage: "xx" }).success).toBe(false);
  });

  it("lists zones with their offset and keeps the saved one", () => {
    const options = timeZoneOptions("UTC", new Date("2026-01-15T12:00:00Z"));
    expect(options.find((o) => o.value === "Europe/Stockholm")?.label).toBe("Europe/Stockholm (GMT+01:00)");
    expect(options.find((o) => o.value === "UTC")?.label).toBe("UTC (GMT+00:00)");
  });
});

describe("email change and auth errors", () => {
  it("validates the new address and needs the password", () => {
    expect(changeEmailSchema.safeParse({ email: "New@Example.com", currentPassword: "x" }).data?.email).toBe("new@example.com");
    expect(changeEmailSchema.safeParse({ email: "nope", currentPassword: "x" }).success).toBe(false);
    expect(changeEmailSchema.safeParse({ email: "a@b.co", currentPassword: "" }).success).toBe(false);
  });

  it("maps network failures without exposing raw messages", () => {
    expect(authErrorKey({ name: "AuthRetryableFetchError", status: 0, code: undefined })).toBe("network");
    expect(authErrorKey({ status: 429, code: undefined })).toBe("rateLimited");
    expect(authErrorKey({ status: 400, code: "invalid_credentials" })).toBe("invalidCredentials");
    expect(authErrorKey({ status: 400, code: "email_not_confirmed" })).toBe("emailNotConfirmed");
  });
});

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { availableLanguageCodes } from "@/i18n/config";
import {
  changePasswordSchema,
  deleteAccountSchema,
  loginSchema,
  passwordChecks,
  registerSchema,
} from "@/lib/validation/auth";
import {
  interestOptions,
  interestsSchema,
  privacySchema,
  profileSchema,
  reservedUsernames,
  usernameSchema,
} from "@/lib/validation/profile";
import { formToObject, toFieldErrors } from "@/lib/validation/shared";

const errorsOf = (schema: { safeParse: (v: unknown) => { success: boolean; error?: unknown } }, value: unknown) => {
  const result = schema.safeParse(value);
  return result.success ? {} : toFieldErrors(result.error as never);
};

const validRegistration = {
  firstName: "Maria",
  lastName: "Svensson",
  email: "  Maria@Example.COM ",
  password: "faithful2day",
  confirmPassword: "faithful2day",
  acceptTerms: true,
  acceptPrivacy: true,
};

describe("registerSchema", () => {
  it("accepts a valid registration and normalises the email", () => {
    const result = registerSchema.safeParse(validRegistration);
    expect(result.success).toBe(true);
    expect(result.data?.email).toBe("maria@example.com");
  });

  it("requires both consents", () => {
    expect(errorsOf(registerSchema, { ...validRegistration, acceptTerms: false, acceptPrivacy: false })).toMatchObject({
      acceptTerms: "termsRequired",
      acceptPrivacy: "privacyRequired",
    });
  });

  it("enforces the password policy and confirmation", () => {
    const base = { ...validRegistration };
    expect(errorsOf(registerSchema, { ...base, password: "short1", confirmPassword: "short1" }).password).toBe("passwordTooShort");
    expect(errorsOf(registerSchema, { ...base, password: "onlyletters", confirmPassword: "onlyletters" }).password).toBe("passwordNumber");
    expect(errorsOf(registerSchema, { ...base, password: "1234567890", confirmPassword: "1234567890" }).password).toBe("passwordLetter");
    expect(errorsOf(registerSchema, { ...base, password: `a1${"x".repeat(80)}` }).password).toBe("passwordTooLong");
    expect(errorsOf(registerSchema, { ...base, confirmPassword: "different99" }).confirmPassword).toBe("passwordMismatch");
  });

  it("rejects malformed emails and blank names", () => {
    expect(errorsOf(registerSchema, { ...validRegistration, email: "not-an-email" }).email).toBe("emailInvalid");
    expect(errorsOf(registerSchema, { ...validRegistration, firstName: "   " }).firstName).toBe("firstNameRequired");
    expect(errorsOf(registerSchema, { ...validRegistration, lastName: "" }).lastName).toBe("lastNameRequired");
    expect(errorsOf(registerSchema, { ...validRegistration, lastName: "x".repeat(41) }).lastName).toBe("nameTooLong");
    expect(errorsOf(registerSchema, { ...validRegistration, firstName: "Ma\u0000ria" }).firstName).toBe("nameInvalid");
  });
});

describe("password helpers", () => {
  it("reports each checklist rule", () => {
    expect(passwordChecks("abc")).toEqual({ length: false, letter: true, number: false });
    expect(passwordChecks("abcdefghi1")).toEqual({ length: true, letter: true, number: true });
  });

  it("refuses to reuse the current password", () => {
    const errors = errorsOf(changePasswordSchema, {
      currentPassword: "faithful2day",
      password: "faithful2day",
      confirmPassword: "faithful2day",
    });
    expect(errors.password).toBe("passwordSame");
  });

  it("login accepts any non-empty password (policy is not re-applied to old passwords)", () => {
    expect(loginSchema.safeParse({ email: "a@b.co", password: "x" }).success).toBe(true);
  });
});

describe("deleteAccountSchema", () => {
  it("needs the password and the exact confirmation word", () => {
    expect(deleteAccountSchema.safeParse({ password: "pw", confirmation: "DELETE" }).success).toBe(true);
    expect(errorsOf(deleteAccountSchema, { password: "pw", confirmation: "delete" }).confirmation).toBe("deleteConfirmation");
    expect(errorsOf(deleteAccountSchema, { password: "", confirmation: "DELETE" }).password).toBe("required");
  });
});

describe("usernameSchema", () => {
  it.each(["maria", "john_316", "a1b", "x".repeat(30)])("accepts %j", (name) => {
    expect(usernameSchema.safeParse(name).success).toBe(true);
  });

  it("lowercases input", () => {
    expect(usernameSchema.parse("  Maria_S ")).toBe("maria_s");
  });

  it.each([
    ["ab", "usernameFormat"],
    ["_maria", "usernameFormat"],
    ["maria_", "usernameFormat"],
    ["ma ria", "usernameFormat"],
    ["maría", "usernameFormat"],
    ["x".repeat(31), "usernameFormat"],
    ["admin", "usernameReserved"],
    ["Jesus", "usernameReserved"],
  ])("rejects %j with %s", (name, key) => {
    expect(errorsOf(usernameSchema, name).form).toBe(key);
  });

  it("matches the reserved list enforced by the database", () => {
    const sql = readFileSync(join(process.cwd(), "supabase/migrations/20261213000100_accounts.sql"), "utf8");
    const block = sql.match(/is_reserved_username[\s\S]*?array\[([\s\S]*?)\]/);
    const fromSql = new Set([...(block?.[1] ?? "").matchAll(/'([^']+)'/g)].map((m) => m[1]));
    expect(fromSql).toEqual(new Set(reservedUsernames));
  });
});

describe("profileSchema", () => {
  const valid = { username: "maria", bio: "", country: "", city: "" };

  it("turns empty optional fields into null", () => {
    expect(profileSchema.parse(valid)).toEqual({ username: "maria", bio: null, country: null, city: null });
  });

  it("validates country codes and lengths", () => {
    expect(profileSchema.parse({ ...valid, country: "se" }).country).toBe("SE");
    expect(errorsOf(profileSchema, { ...valid, country: "XX" }).country).toBe("countryInvalid");
    expect(errorsOf(profileSchema, { ...valid, bio: "x".repeat(281) }).bio).toBe("bioTooLong");
    expect(errorsOf(profileSchema, { ...valid, city: "x".repeat(81) }).city).toBe("cityTooLong");
  });
});

describe("privacy and interests", () => {
  it("only accepts known visibility values", () => {
    const base = { showBio: true, showCountry: true, discoverable: false };
    expect(privacySchema.safeParse({ ...base, profileVisibility: "members" }).success).toBe(true);
    expect(privacySchema.safeParse({ ...base, profileVisibility: "everyone" }).success).toBe(false);
  });

  it("only accepts listed interests", () => {
    expect(interestsSchema.safeParse({ interests: ["prayer", "bible_study"] }).success).toBe(true);
    expect(interestsSchema.safeParse({ interests: ["admin"] }).success).toBe(false);
    expect(interestsSchema.safeParse({ interests: [] }).success).toBe(true);
  });

  it("keeps languages and interests in sync with the database", () => {
    const sql = readFileSync(join(process.cwd(), "supabase/migrations/20261213000100_accounts.sql"), "utf8");
    const list = (fn: string) => {
      const body = sql.match(new RegExp(`function public\\.${fn}\\(\\)[\\s\\S]*?array\\[([\\s\\S]*?)\\]`));
      return [...(body?.[1] ?? "").matchAll(/'([^']+)'/g)].map((m) => m[1]);
    };
    expect(list("supported_languages").sort()).toEqual([...availableLanguageCodes].sort());
    expect(list("supported_interests").sort()).toEqual([...interestOptions].sort());
  });
});

describe("formToObject", () => {
  it("reads strings, repeated keys and checkbox booleans, skipping action fields", () => {
    const form = new FormData();
    form.append("name", "Maria");
    form.append("interests", "prayer");
    form.append("interests", "videos");
    form.append("remember", "on");
    form.append("$ACTION_ID_abc", "");
    expect(formToObject(form, ["remember", "acceptTerms"])).toEqual({
      name: "Maria",
      interests: ["prayer", "videos"],
      remember: true,
      acceptTerms: false,
    });
  });
});

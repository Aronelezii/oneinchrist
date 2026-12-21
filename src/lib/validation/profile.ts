import { z } from "zod";
import { availableLanguageCodes } from "@/i18n/config";
import { isCountryCode } from "./countries";
import type { ValidationKey } from "./shared";
import { firstNameSchema, lastNameSchema, timeZoneSchema } from "./auth";

const msg = (key: ValidationKey) => ({ error: key });

/** Keep in sync with public.is_reserved_username() in the migrations. */
export const reservedUsernames: ReadonlySet<string> = new Set([
  "admin", "administrator", "root", "system", "support", "help", "staff",
  "moderator", "mod", "official", "oneinchrist", "one_in_christ", "team",
  "security", "privacy", "legal", "terms", "settings", "profile", "dashboard",
  "login", "logout", "register", "signup", "signin", "onboarding", "account",
  "api", "auth", "about", "contact", "mission", "bible", "grow", "community",
  "churches", "jesus", "christ", "god", "null", "undefined", "anonymous",
]);

export const usernameRules = { min: 3, max: 30, pattern: /^[a-z0-9][a-z0-9_]{1,28}[a-z0-9]$/ } as const;

export const usernameSchema = z
  .string(msg("usernameRequired"))
  .trim()
  .toLowerCase()
  .min(1, msg("usernameRequired"))
  .regex(usernameRules.pattern, msg("usernameFormat"))
  .refine((v) => !reservedUsernames.has(v), msg("usernameReserved"));

export const bioLimit = 280;

const optionalText = (max: number, key: ValidationKey) =>
  z
    .string()
    .trim()
    .max(max, msg(key))
    .transform((v) => (v === "" ? null : v));

export const bioSchema = optionalText(bioLimit, "bioTooLong");
export const citySchema = optionalText(80, "cityTooLong");

export const countrySchema = z
  .string()
  .trim()
  .toUpperCase()
  .refine((v) => v === "" || isCountryCode(v), msg("countryInvalid"))
  .transform((v) => (v === "" ? null : v));

export const languageSchema = z
  .string(msg("languageInvalid"))
  .refine((v) => (availableLanguageCodes as readonly string[]).includes(v), msg("languageInvalid"));

/** Public profile (settings → Profile). Names live in account settings. */
export const profileSchema = z.object({
  username: usernameSchema,
  bio: bioSchema,
  country: countrySchema,
  city: citySchema,
});

export const onboardingProfileSchema = z.object({
  firstName: firstNameSchema,
  lastName: lastNameSchema,
  username: usernameSchema,
  bio: bioSchema,
});

/** Personal information (settings → Account). */
export const personalInfoSchema = z.object({
  firstName: firstNameSchema,
  lastName: lastNameSchema,
  timezone: timeZoneSchema,
  preferredLanguage: languageSchema,
});

export const visibilityOptions = ["public", "members", "private"] as const;

export const privacySchema = z.object({
  profileVisibility: z.enum(visibilityOptions, msg("visibilityInvalid")),
  showBio: z.boolean(),
  showCountry: z.boolean(),
  discoverable: z.boolean(),
});

export const notificationsSchema = z.object({
  emailNotifications: z.boolean(),
  inAppNotifications: z.boolean(),
});

/** Optional onboarding interests: content preferences only. */
export const interestOptions = [
  "bible_study",
  "prayer",
  "community",
  "discipleship",
  "evangelism",
  "videos",
  "church_ministry",
] as const;

export const interestsSchema = z.object({
  interests: z.array(z.enum(interestOptions, msg("interestInvalid"))).max(interestOptions.length),
});

/** Avatar upload limits; mirrored by the Storage bucket configuration. */
export const avatarRules = {
  maxBytes: 2 * 1024 * 1024,
  types: ["image/jpeg", "image/png", "image/webp"] as const,
  /** Output size of the client-side resize. */
  size: 512,
} as const;

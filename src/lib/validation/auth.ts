import { z } from "zod";
import type { ValidationKey } from "./shared";

const msg = (key: ValidationKey) => ({ error: key });

export const passwordPolicy = { min: 10, max: 72 } as const;

export const emailSchema = z
  .string(msg("required"))
  .trim()
  .min(1, msg("required"))
  .max(254, msg("emailTooLong"))
  .toLowerCase()
  .pipe(z.email(msg("emailInvalid")));

/**
 * 10–72 characters (72 is the bcrypt limit used by Supabase Auth), with at
 * least one letter and one number. Length matters more than complexity;
 * Supabase's leaked-password protection can be enabled on top of this.
 */
export const passwordSchema = z
  .string(msg("required"))
  .min(1, msg("required"))
  .min(passwordPolicy.min, msg("passwordTooShort"))
  .max(passwordPolicy.max, msg("passwordTooLong"))
  .regex(/\p{L}/u, msg("passwordLetter"))
  .regex(/\p{N}/u, msg("passwordNumber"));

export const nameRules = { max: 40 } as const;

/** No control characters (they would break display names and emails). */
const noControl = (v: string) => !/\p{Cc}/u.test(v);

export const firstNameSchema = z
  .string(msg("firstNameRequired"))
  .trim()
  .min(1, msg("firstNameRequired"))
  .max(nameRules.max, msg("nameTooLong"))
  .refine(noControl, msg("nameInvalid"));

export const lastNameSchema = z
  .string(msg("lastNameRequired"))
  .trim()
  .min(1, msg("lastNameRequired"))
  .max(nameRules.max, msg("nameTooLong"))
  .refine(noControl, msg("nameInvalid"));

/** True for an IANA time zone this runtime knows, such as "Europe/Stockholm". */
export function isValidTimeZone(value: string) {
  if (!value || value.length > 64) return false;
  try {
    new Intl.DateTimeFormat("en", { timeZone: value });
    return true;
  } catch {
    return false;
  }
}

export const timeZoneSchema = z
  .string(msg("timezoneInvalid"))
  .trim()
  .refine(isValidTimeZone, msg("timezoneInvalid"));

/**
 * The time zone a new account starts with: detected in the browser and sent
 * in a hidden field. Anything unknown becomes UTC rather than blocking sign-up.
 */
const signUpTimeZoneSchema = z
  .string()
  .optional()
  .transform((v) => (v && isValidTimeZone(v.trim()) ? v.trim() : "UTC"));

const accepted = (key: ValidationKey) =>
  z.boolean(msg(key)).refine((value) => value, msg(key));

export const registerSchema = z
  .object({
    firstName: firstNameSchema,
    lastName: lastNameSchema,
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string(msg("required")).min(1, msg("required")),
    acceptTerms: accepted("termsRequired"),
    acceptPrivacy: accepted("privacyRequired"),
    timezone: signUpTimeZoneSchema,
  })
  .refine((v) => v.password === v.confirmPassword, {
    path: ["confirmPassword"],
    ...msg("passwordMismatch"),
  });

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string(msg("required")).min(1, msg("required")).max(passwordPolicy.max, msg("passwordTooLong")),
  remember: z.boolean().default(false),
});

export const emailOnlySchema = z.object({ email: emailSchema });

export const changeEmailSchema = z.object({
  email: emailSchema,
  currentPassword: z.string(msg("required")).min(1, msg("required")).max(passwordPolicy.max, msg("passwordTooLong")),
});

export const resetPasswordSchema = z
  .object({
    password: passwordSchema,
    confirmPassword: z.string(msg("required")).min(1, msg("required")),
  })
  .refine((v) => v.password === v.confirmPassword, {
    path: ["confirmPassword"],
    ...msg("passwordMismatch"),
  });

export const changePasswordSchema = z
  .object({
    currentPassword: z.string(msg("required")).min(1, msg("required")),
    password: passwordSchema,
    confirmPassword: z.string(msg("required")).min(1, msg("required")),
  })
  .refine((v) => v.password === v.confirmPassword, {
    path: ["confirmPassword"],
    ...msg("passwordMismatch"),
  })
  .refine((v) => v.password !== v.currentPassword, {
    path: ["password"],
    ...msg("passwordSame"),
  });

/** The word users type to confirm account deletion. */
export const DELETE_CONFIRMATION_WORD = "DELETE";

export const deleteAccountSchema = z.object({
  password: z.string(msg("required")).min(1, msg("required")),
  confirmation: z
    .string(msg("deleteConfirmation"))
    .trim()
    .refine((v) => v === DELETE_CONFIRMATION_WORD, msg("deleteConfirmation")),
});

/**
 * A rough 0–4 strength score for the strength meter. It only guides people
 * toward longer, more varied passwords; the policy above is what is enforced
 * (and Supabase's leaked-password protection can be enabled on top).
 */
export function passwordStrength(password: string): PasswordStrength {
  if (!password) return 0;
  const checks = passwordChecks(password);
  if (!checks.length || !checks.letter || !checks.number || /^(.)\1+$/u.test(password)) return 1;
  const variety = [/\p{Ll}/u, /\p{Lu}/u, /\p{N}/u, /[^\p{L}\p{N}]/u].filter((r) => r.test(password)).length;
  let score = 2;
  if (password.length >= 14) score += 1;
  if (password.length >= 18 || variety >= 3) score += 1;
  return Math.min(score, 4) as PasswordStrength;
}

export type PasswordStrength = 0 | 1 | 2 | 3 | 4;

/** Checks for the live password checklist shown under password fields. */
export function passwordChecks(password: string) {
  return {
    length: password.length >= passwordPolicy.min && password.length <= passwordPolicy.max,
    letter: /\p{L}/u.test(password),
    number: /\p{N}/u.test(password),
  };
}

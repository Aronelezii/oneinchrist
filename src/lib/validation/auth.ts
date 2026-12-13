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

export const fullNameSchema = z
  .string(msg("nameRequired"))
  .trim()
  .min(1, msg("nameRequired"))
  .max(80, msg("nameTooLong"));

const accepted = (key: ValidationKey) =>
  z.boolean(msg(key)).refine((value) => value, msg(key));

export const registerSchema = z
  .object({
    fullName: fullNameSchema,
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string(msg("required")).min(1, msg("required")),
    acceptTerms: accepted("termsRequired"),
    acceptPrivacy: accepted("privacyRequired"),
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

/** Checks for the live password checklist shown under password fields. */
export function passwordChecks(password: string) {
  return {
    length: password.length >= passwordPolicy.min && password.length <= passwordPolicy.max,
    letter: /\p{L}/u.test(password),
    number: /\p{N}/u.test(password),
  };
}

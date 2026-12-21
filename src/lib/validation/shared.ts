import type { z } from "zod";

/**
 * Validation messages are translation keys in the `Validation` namespace,
 * so the same schemas produce localized errors on client and server.
 */
export type ValidationKey =
  | "required"
  | "emailInvalid"
  | "emailTooLong"
  | "passwordTooShort"
  | "passwordTooLong"
  | "passwordLetter"
  | "passwordNumber"
  | "passwordMismatch"
  | "passwordSame"
  | "termsRequired"
  | "privacyRequired"
  | "nameRequired"
  | "firstNameRequired"
  | "lastNameRequired"
  | "nameTooLong"
  | "nameInvalid"
  | "timezoneInvalid"
  | "usernameRequired"
  | "usernameFormat"
  | "usernameReserved"
  | "usernameTaken"
  | "bioTooLong"
  | "countryInvalid"
  | "cityTooLong"
  | "languageInvalid"
  | "visibilityInvalid"
  | "interestInvalid"
  | "deleteConfirmation";

export type FieldErrors<T extends string = string> = Partial<Record<T, ValidationKey>>;

/** First error per field, as translation keys. */
export function toFieldErrors<T extends string>(error: z.ZodError): FieldErrors<T> {
  const result: Partial<Record<string, ValidationKey>> = {};
  for (const issue of error.issues) {
    const field = String(issue.path[0] ?? "form");
    if (!result[field]) result[field] = issue.message as ValidationKey;
  }
  return result as FieldErrors<T>;
}

/** Read a FormData into a plain object of strings and checkbox booleans. */
export function formToObject(formData: FormData, checkboxes: readonly string[] = []) {
  const data: Record<string, string | boolean | string[]> = {};
  for (const [key, value] of formData.entries()) {
    if (typeof value !== "string" || key.startsWith("$ACTION")) continue;
    const existing = data[key];
    if (existing === undefined) data[key] = value;
    else data[key] = Array.isArray(existing) ? [...existing, value] : [String(existing), value];
  }
  for (const key of checkboxes) {
    const value = data[key];
    data[key] = value === "on" || value === "true";
  }
  return data;
}

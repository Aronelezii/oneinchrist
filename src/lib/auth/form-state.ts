import type { FieldErrors } from "@/lib/validation/shared";

/** Keys in the `Auth.errors` namespace. */
export type AuthErrorKey =
  | "generic"
  | "notConfigured"
  | "invalidCredentials"
  | "emailNotConfirmed"
  | "rateLimited"
  | "weakPassword"
  | "samePassword"
  | "sessionExpired"
  | "network"
  | "emailUnchanged"
  | "recoveryRequired"
  | "wrongPassword"
  | "usernameTaken"
  | "uploadFailed"
  | "deleteUnavailable";

/** Result of a form Server Action, consumed with useActionState. */
export type FormState<F extends string = string> = {
  status: "idle" | "error" | "success";
  fieldErrors?: FieldErrors<F>;
  formError?: AuthErrorKey;
  /** Non-secret values to put back into the form after a server error. */
  values?: Partial<Record<F, string>>;
  /** Changes on every submission so success messages can re-announce. */
  submittedAt?: number;
};

export const idleState: FormState = { status: "idle" };

export function errorState<F extends string>(
  formError: AuthErrorKey,
  values?: Partial<Record<F, string>>,
): FormState<F> {
  return { status: "error", formError, values, submittedAt: Date.now() };
}

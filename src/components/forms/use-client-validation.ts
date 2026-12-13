"use client";

import { useState, type FormEvent } from "react";
import type { z } from "zod";
import { formToObject, toFieldErrors, type FieldErrors } from "@/lib/validation/shared";

/**
 * Validate a form in the browser with the same Zod schema the Server Action
 * uses. Invalid submissions are stopped before reaching the server, and focus
 * moves to the first invalid field. The server always validates again.
 */
export function useClientValidation<F extends string>(
  schema: z.ZodType,
  options: { checkboxes?: readonly string[]; transform?: (data: Record<string, unknown>) => unknown } = {},
) {
  const [errors, setErrors] = useState<FieldErrors<F>>({});

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    const form = event.currentTarget;
    const raw = formToObject(new FormData(form), options.checkboxes);
    const result = schema.safeParse(options.transform ? options.transform(raw) : raw);
    if (result.success) {
      setErrors({});
      return;
    }
    event.preventDefault();
    const next = toFieldErrors<F>(result.error);
    setErrors(next);
    setTimeout(() => {
      form.querySelector<HTMLElement>("[aria-invalid='true']")?.focus();
    }, 0);
  }

  function clear(field: F) {
    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  }

  return { errors, onSubmit, clear, hasErrors: Object.keys(errors).length > 0 };
}

/** Prefer client errors; fall back to errors returned by the server. */
export function mergeErrors<F extends string>(client: FieldErrors<F>, server?: FieldErrors<F>): FieldErrors<F> {
  return Object.keys(client).length > 0 ? client : (server ?? {});
}

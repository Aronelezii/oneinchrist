export type Messages = Record<string, unknown>;

/**
 * Deep-merge `override` onto `base`: nested objects merge, everything else
 * (strings, arrays) replaces. Used to fall back to English for keys a
 * partial translation does not have yet.
 */
export function mergeMessages(base: Messages, override: Messages): Messages {
  const result: Messages = { ...base };
  for (const [key, value] of Object.entries(override)) {
    const current = result[key];
    result[key] = isObject(value) && isObject(current) ? mergeMessages(current, value) : value;
  }
  return result;
}

const isObject = (value: unknown): value is Messages =>
  Boolean(value) && typeof value === "object" && !Array.isArray(value);

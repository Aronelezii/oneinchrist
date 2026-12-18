import type { ContentKind } from "./types";

/**
 * What this browser keeps about devotionals and articles: saved pieces,
 * personal notes and text size. Nothing is sent to the server, and the
 * interface says so. To move this into accounts, keep the shape and replace
 * the reads and writes in components/content/reading-store.ts.
 */
export type SavedItem = { kind: ContentKind; slug: string; title: string };
export type ReadingDevice = {
  /** 0 to 3; 1 is the normal size. */
  textSize: number;
  saved: SavedItem[];
  /** By "kind/slug". */
  notes: Record<string, string>;
};

export const emptyDevice: ReadingDevice = { textSize: 1, saved: [], notes: {} };
export const deviceLimits = { maxTextSize: 3, saved: 100, note: 5000 } as const;

export const itemKey = (item: { kind: ContentKind; slug: string }) => `${item.kind}/${item.slug}`;

const keyPattern = /^(devotional|article)\/[a-z0-9-]{1,120}$/;
const record = (value: unknown) => (typeof value === "object" && value !== null ? value : {}) as Record<string, unknown>;

/** Stored data may be old or edited by hand, so only keep what is valid. */
export function normalizeDevice(value: unknown): ReadingDevice {
  const data = record(value);
  const saved: SavedItem[] = [];
  for (const entry of Array.isArray(data.saved) ? data.saved : []) {
    const { kind, slug, title } = record(entry);
    if (typeof title !== "string" || !title || !keyPattern.test(`${kind}/${slug}`)) continue;
    const item = { kind: kind as ContentKind, slug: slug as string, title: title.slice(0, 200) };
    if (!saved.some((s) => itemKey(s) === itemKey(item))) saved.push(item);
  }
  const notes: Record<string, string> = {};
  for (const [key, text] of Object.entries(record(data.notes))) {
    if (keyPattern.test(key) && typeof text === "string" && text.trim()) notes[key] = text.slice(0, deviceLimits.note);
  }
  const size = data.textSize;
  const valid = typeof size === "number" && Number.isInteger(size) && size >= 0 && size <= deviceLimits.maxTextSize;
  return { textSize: valid ? size : emptyDevice.textSize, saved: saved.slice(0, deviceLimits.saved), notes };
}

export const withSaved = (device: ReadingDevice, item: SavedItem, on: boolean): ReadingDevice => {
  const others = device.saved.filter((s) => itemKey(s) !== itemKey(item));
  return { ...device, saved: on ? [item, ...others].slice(0, deviceLimits.saved) : others };
};

/** An empty note removes it. */
export function withNote(device: ReadingDevice, key: string, text: string): ReadingDevice {
  const notes = { ...device.notes };
  const clean = text.trim().slice(0, deviceLimits.note);
  if (clean) notes[key] = clean;
  else delete notes[key];
  return { ...device, notes };
}

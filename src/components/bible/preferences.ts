"use client";

import { useSyncExternalStore } from "react";
import { defaultPreferences, normalizePreferences, type ReaderPreferences } from "@/lib/bible/constants";

/**
 * Reading preferences in this browser. For members the saved row in the
 * database wins and is copied here, so the next page shows it at once.
 */
export const PREFERENCES_KEY = "oic-bible-preferences";

let current: ReaderPreferences | null = null;
const listeners = new Set<() => void>();

function read(): ReaderPreferences {
  if (!current) {
    try {
      current = normalizePreferences(JSON.parse(window.localStorage.getItem(PREFERENCES_KEY) ?? "null"));
    } catch {
      current = defaultPreferences;
    }
  }
  return current;
}

export function storePreferences(next: ReaderPreferences) {
  current = next;
  try {
    window.localStorage.setItem(PREFERENCES_KEY, JSON.stringify(next));
  } catch {
    // Storage may be blocked; the choice then lasts until the page closes.
  }
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== PREFERENCES_KEY) return;
    current = null;
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export const useReaderPreferences = () => useSyncExternalStore(subscribe, read, () => defaultPreferences);

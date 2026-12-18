"use client";

import { useSyncExternalStore } from "react";
import { emptyDevice, normalizeDevice, type ReadingDevice } from "@/lib/content/device";

const DEVICE_KEY = "oic-reading";

let current: ReadingDevice | null = null;
/** False when the browser refuses to store anything, for example in some private windows. */
let stored = true;
const listeners = new Set<() => void>();

function read(): ReadingDevice {
  if (!current) {
    try {
      current = normalizeDevice(JSON.parse(window.localStorage.getItem(DEVICE_KEY) ?? "null"));
    } catch {
      current = emptyDevice;
    }
  }
  return current;
}

/** Changes what is kept. Returns whether it will still be there after the page closes. */
export function updateDevice(change: (device: ReadingDevice) => ReadingDevice): boolean {
  current = change(read());
  try {
    window.localStorage.setItem(DEVICE_KEY, JSON.stringify(current));
    stored = true;
  } catch {
    stored = false;
  }
  for (const listener of listeners) listener();
  return stored;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== DEVICE_KEY && event.key !== null) return;
    current = null;
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export const useReadingDevice = () => useSyncExternalStore(subscribe, read, () => emptyDevice);

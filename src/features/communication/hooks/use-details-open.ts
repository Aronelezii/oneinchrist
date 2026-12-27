"use client";

import { useSyncExternalStore } from "react";

const key = "oneinchrist.messages.details";
const listeners = new Set<() => void>();
/** Keeps working where storage is blocked. */
let fallback = true;

function read() {
  try {
    return localStorage.getItem(key) !== "closed";
  } catch {
    return fallback;
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Whether the details stay open beside a conversation on wide screens. Remembered on this device. */
export function useDetailsOpen() {
  return useSyncExternalStore(subscribe, read, () => true);
}

export function setDetailsOpen(open: boolean) {
  fallback = open;
  try {
    localStorage.setItem(key, open ? "open" : "closed");
  } catch {
    // The choice then lasts until the page is reloaded.
  }
  listeners.forEach((listener) => listener());
}

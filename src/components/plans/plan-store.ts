"use client";

import { useSyncExternalStore } from "react";
import { emptyPlanDevice, localDate, normalizePlanDevice, type LocalDate, type PlanDevice } from "@/lib/plans/progress";

/**
 * Where a reader's plans are kept: in this browser, for now. To move them
 * into accounts, load the same shape from private tables and replace the
 * write in updatePlans with Server Actions. No component reads or writes
 * storage itself.
 */
const PLANS_KEY = "oic-reading-plans";

let current: PlanDevice | null = null;
const listeners = new Set<() => void>();

function read(): PlanDevice {
  if (!current) {
    try {
      current = normalizePlanDevice(JSON.parse(window.localStorage.getItem(PLANS_KEY) ?? "null"));
    } catch {
      current = emptyPlanDevice;
    }
  }
  return current;
}

/** Changes what is kept. Returns whether it will still be there after the page closes. */
export function updatePlans(change: (device: PlanDevice, today: LocalDate) => PlanDevice): boolean {
  current = change(read(), localDate(new Date()));
  let stored = true;
  try {
    window.localStorage.setItem(PLANS_KEY, JSON.stringify(current));
  } catch {
    stored = false;
  }
  for (const listener of listeners) listener();
  return stored;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== PLANS_KEY && event.key !== null) return;
    current = null;
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** Empty on the server and during the first render, so the page matches. */
export const usePlans = () => useSyncExternalStore(subscribe, read, () => emptyPlanDevice);

/** A page left open overnight should know that a new day has begun. */
function subscribeToday(listener: () => void) {
  const timer = setInterval(listener, 60_000);
  document.addEventListener("visibilitychange", listener);
  return () => {
    clearInterval(timer);
    document.removeEventListener("visibilitychange", listener);
  };
}

/** The date on the reader's clock; null until the page runs in the browser. */
export const useToday = () => useSyncExternalStore(subscribeToday, () => localDate(new Date()), () => null);

const noChange = () => () => {};
/** The device's IANA time zone; null until the page runs in the browser. */
export const useDeviceTimeZone = () =>
  useSyncExternalStore(noChange, () => Intl.DateTimeFormat().resolvedOptions().timeZone, () => null);

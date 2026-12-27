"use client";

import { useSyncExternalStore } from "react";
import { feedTabs, type FeedTab } from "../utils/posts";

const key = "oneinchrist.community.startTab";
const changed = "oneinchrist:start-tab";

function read(): FeedTab {
  try {
    const value = localStorage.getItem(key) as FeedTab | null;
    return value && feedTabs.includes(value) ? value : "forYou";
  } catch {
    // Storage can be switched off; the default is fine.
    return "forYou";
  }
}

function subscribe(update: () => void) {
  window.addEventListener(changed, update);
  window.addEventListener("storage", update);
  return () => {
    window.removeEventListener(changed, update);
    window.removeEventListener("storage", update);
  };
}

export function saveStartTab(tab: FeedTab) {
  try {
    localStorage.setItem(key, tab);
  } catch {
    // Not remembered, but nothing breaks.
  }
  window.dispatchEvent(new Event(changed));
}

/** The only thing the community keeps on the device: which tab to open on. */
export function useStartTab() {
  return useSyncExternalStore(subscribe, read, () => "forYou" as const);
}

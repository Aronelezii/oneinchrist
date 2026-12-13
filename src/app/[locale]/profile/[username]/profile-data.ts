import "server-only";
import { getProfileCard } from "@/lib/social/queries";
import { usernameRules } from "@/lib/validation/profile";

/** Profile from a URL segment; null when invalid, hidden or not found. */
export async function loadProfileCard(raw: string) {
  let username: string;
  try {
    username = decodeURIComponent(raw).toLowerCase();
  } catch {
    return null;
  }
  if (!usernameRules.pattern.test(username)) return null;
  return getProfileCard(username);
}

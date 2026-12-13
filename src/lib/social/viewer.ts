import "server-only";
import { cache } from "react";
import { getAccount } from "@/lib/auth/session";
import { avatarUrl } from "@/lib/supabase/env";
import type { Viewer } from "./types";

const staffRoles = new Set(["moderator", "admin", "super_admin"]);

/**
 * The signed-in member for the social UI, or null. Roles are read from the
 * database through RLS; `isStaff` only decides what to show. Every staff
 * action is checked again by the database.
 */
export const getViewer = cache(async (): Promise<Viewer> => {
  const account = await getAccount();
  if (!account) return null;
  const restricted = account.profile.restricted_until;
  return {
    id: account.user.id,
    username: account.profile.username,
    name: account.profile.full_name,
    avatarUrl: avatarUrl(account.profile.avatar_path),
    isStaff: account.roles.some((r) => staffRoles.has(r)),
    restrictedUntil: restricted && Date.parse(restricted) > Date.now() ? restricted : null,
  };
});

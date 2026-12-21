import { Bell, CircleUserRound, HandHeart, Languages, LayoutGrid, Lock, ShieldCheck, UserRound } from "lucide-react";
import { accountRoutes } from "@/lib/site";

/** Settings areas, shared by the settings navigation and the overview page. */
export const settingsSections = [
  { key: "overview", href: accountRoutes.settings, icon: LayoutGrid },
  { key: "account", href: accountRoutes.settingsAccount, icon: CircleUserRound },
  { key: "profile", href: accountRoutes.settingsProfile, icon: UserRound },
  { key: "privacy", href: accountRoutes.settingsPrivacy, icon: Lock },
  { key: "safety", href: accountRoutes.settingsSafety, icon: HandHeart },
  { key: "language", href: accountRoutes.settingsLanguage, icon: Languages },
  { key: "notifications", href: accountRoutes.settingsNotifications, icon: Bell },
  { key: "security", href: accountRoutes.settingsSecurity, icon: ShieldCheck },
] as const;

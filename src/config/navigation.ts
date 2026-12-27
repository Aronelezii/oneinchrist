import {
  BookOpen,
  Building2,
  Church,
  CircleUserRound,
  Clapperboard,
  Globe,
  House,
  LayoutDashboard,
  MessageCircle,
  Settings,
  ShieldCheck,
  Sprout,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import type navigationMessages from "@/messages/en/navigation.json";
import { routes } from "./routes";

/** Permissions a navigation item can ask for. Later phases extend this list. */
export type Permission = "admin.access";

export type NavLabelKey = keyof (typeof navigationMessages)["items"];

export type NavItem = {
  /** Key in the Navigation.items messages. */
  key: NavLabelKey;
  href: string;
  icon?: LucideIcon;
  /** "planned" items are shown as coming soon and are not links. */
  status: "available" | "planned";
  /** Hidden from anyone without this permission. */
  requires?: Permission;
  /** Current on its own page only, for a page whose address starts all the others. */
  exact?: boolean;
  /** Also shown in the bottom bar on small screens. */
  inBottomBar?: boolean;
};

export const publicNavigation: NavItem[] = [
  { key: "vision", href: routes.public.vision, status: "available" },
  { key: "divisions", href: routes.public.divisions, status: "available" },
];

export const platformNavigation: NavItem[] = [
  { key: "home", href: routes.platform.home, icon: House, status: "available", inBottomBar: true },
  { key: "community", href: routes.platform.community, icon: UsersRound, status: "planned", inBottomBar: true },
  { key: "bible", href: routes.platform.bible, icon: BookOpen, status: "planned", inBottomBar: true },
  { key: "grow", href: routes.platform.grow, icon: Sprout, status: "planned" },
  { key: "media", href: routes.platform.media, icon: Clapperboard, status: "planned" },
  { key: "missions", href: routes.platform.missions, icon: Globe, status: "planned" },
  { key: "churches", href: routes.platform.churches, icon: Church, status: "planned" },
  { key: "messages", href: routes.platform.messages, icon: MessageCircle, status: "planned", inBottomBar: true },
  { key: "profile", href: routes.platform.profile, icon: CircleUserRound, status: "planned" },
];

export const adminNavigation: NavItem[] = [
  { key: "overview", href: routes.admin.overview, icon: LayoutDashboard, status: "available", exact: true, requires: "admin.access" },
  { key: "people", href: routes.admin.people, icon: UsersRound, status: "planned", requires: "admin.access" },
  { key: "organizations", href: routes.admin.organizations, icon: Building2, status: "planned", requires: "admin.access" },
  { key: "moderation", href: routes.admin.moderation, icon: ShieldCheck, status: "planned", requires: "admin.access" },
  { key: "settings", href: routes.admin.settings, icon: Settings, status: "planned", requires: "admin.access" },
];

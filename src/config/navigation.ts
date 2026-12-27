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
  /** Pages below this address that belong to other items. */
  except?: readonly string[];
  /** Also shown in the bottom bar on small screens. */
  inBottomBar?: boolean;
  /** One-line name for the bottom bar, when the usual one is too long. */
  shortKey?: NavLabelKey;
};

export const publicNavigation: NavItem[] = [
  { key: "home", href: routes.public.home, status: "available" },
  { key: "about", href: routes.public.about, status: "available" },
  { key: "explore", href: routes.public.explore, status: "available" },
  { key: "mission", href: routes.public.mission, status: "available" },
  { key: "contact", href: routes.public.contact, status: "available" },
];

/** Footer columns. Headings are in the Navigation.footer.groups messages. */
export const footerNavigation: { key: "platform" | "about" | "together"; items: NavItem[] }[] = [
  {
    key: "platform",
    items: [
      { key: "explore", href: routes.public.explore, status: "available" },
      { key: "community", href: routes.public.community, status: "available" },
      { key: "bibleDiscipleship", href: routes.public.bible, status: "available" },
      { key: "christianMedia", href: routes.public.media, status: "available" },
      { key: "preview", href: routes.platform.home, status: "available" },
    ],
  },
  {
    key: "about",
    items: [
      { key: "about", href: routes.public.about, status: "available" },
      { key: "mission", href: routes.public.mission, status: "available" },
      { key: "contact", href: routes.public.contact, status: "available" },
    ],
  },
  {
    key: "together",
    items: [
      { key: "churchesOrganizations", href: routes.public.churches, status: "available" },
      { key: "missionsServing", href: routes.public.missions, status: "available" },
    ],
  },
];

export const legalNavigation: NavItem[] = [
  { key: "privacy", href: routes.public.privacy, status: "available" },
  { key: "terms", href: routes.public.terms, status: "available" },
  { key: "designSystem", href: routes.public.designSystem, status: "available" },
];

export const platformNavigation: NavItem[] = [
  { key: "home", href: routes.platform.home, icon: House, status: "available", inBottomBar: true },
  { key: "community", href: routes.platform.community, icon: UsersRound, status: "available", inBottomBar: true },
  { key: "bible", href: routes.platform.bible, icon: BookOpen, status: "planned", inBottomBar: true },
  { key: "grow", href: routes.platform.grow, icon: Sprout, status: "planned" },
  { key: "media", href: routes.platform.media, icon: Clapperboard, status: "planned" },
  { key: "missions", href: routes.platform.missions, icon: Globe, status: "planned" },
  { key: "churches", href: routes.platform.churches, icon: Church, status: "planned" },
  { key: "messages", href: routes.platform.messages, icon: MessageCircle, status: "available", inBottomBar: true },
  { key: "profile", href: routes.platform.profile, icon: CircleUserRound, status: "planned" },
];

export const adminNavigation: NavItem[] = [
  { key: "overview", href: routes.admin.overview, icon: LayoutDashboard, status: "available", exact: true, requires: "admin.access" },
  { key: "people", href: routes.admin.people, icon: UsersRound, status: "planned", requires: "admin.access" },
  { key: "organizations", href: routes.admin.organizations, icon: Building2, status: "planned", requires: "admin.access" },
  { key: "moderation", href: routes.admin.moderation, icon: ShieldCheck, status: "planned", requires: "admin.access" },
  { key: "settings", href: routes.admin.settings, icon: Settings, status: "planned", requires: "admin.access" },
];

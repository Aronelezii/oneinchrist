import { Bell, HandHelping, MessageCircle, Search, Settings, UserRoundPlus, UsersRound, Waypoints } from "lucide-react";
import type { NavItem } from "@/config/navigation";
import { routes } from "@/config/routes";

const { inbox, groups, requests, search, notifications, settings } = routes.messages;

/** Used by the rail, the menu and the bottom bar of the messages and connections pages. */
export const communicationNavigation: NavItem[] = [
  { key: "community", href: routes.community.feed, icon: UsersRound, status: "available", inBottomBar: true },
  { key: "messages", href: inbox, except: [groups, requests, search, notifications, settings], icon: MessageCircle, status: "available", inBottomBar: true },
  { key: "groups", href: groups, icon: Waypoints, status: "available" },
  { key: "messageRequests", shortKey: "requests", href: requests, icon: HandHelping, status: "available" },
  { key: "connections", href: routes.connections.mine, icon: UserRoundPlus, status: "available", inBottomBar: true },
  { key: "notifications", shortKey: "alerts", href: notifications, icon: Bell, status: "available", inBottomBar: true },
  { key: "search", href: search, icon: Search, status: "available" },
  { key: "settings", href: settings, icon: Settings, status: "available" },
];

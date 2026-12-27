import { Bookmark, CircleUserRound, Compass, HandHeart, House, MessageCircle, ScrollText, Settings, UserRoundCheck, UserRoundPlus, UsersRound } from "lucide-react";
import type { NavItem } from "@/config/navigation";
import { routes } from "@/config/routes";
import { currentMemberId } from "./data/demo-members";
import { memberHref } from "./utils/posts";

export const communityNavigation: NavItem[] = [
  { key: "home", href: routes.platform.home, icon: House, status: "available" },
  { key: "community", href: routes.community.feed, icon: UsersRound, status: "available", exact: true, inBottomBar: true },
  { key: "discover", href: routes.community.discover, icon: Compass, status: "available", inBottomBar: true },
  { key: "testimonies", href: routes.community.testimonies, icon: ScrollText, status: "available" },
  { key: "prayerRequests", shortKey: "prayer", href: routes.community.prayer, icon: HandHeart, status: "available", inBottomBar: true },
  { key: "messages", href: routes.messages.inbox, icon: MessageCircle, status: "available" },
  { key: "connections", href: routes.connections.mine, icon: UserRoundPlus, status: "available" },
  { key: "following", href: routes.community.following, icon: UserRoundCheck, status: "available" },
  { key: "savedPosts", href: routes.community.saved, icon: Bookmark, status: "available" },
  { key: "myProfile", href: memberHref(currentMemberId), icon: CircleUserRound, status: "available", inBottomBar: true },
  { key: "settings", href: routes.community.settings, icon: Settings, status: "available" },
];

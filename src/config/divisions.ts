import {
  BookOpen,
  Church,
  Clapperboard,
  Globe,
  MessageCircle,
  ShieldCheck,
  Sprout,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import type divisionMessages from "@/messages/en/divisions.json";
import { routes } from "./routes";

export type DivisionKey = keyof (typeof divisionMessages)["items"];

export type Division = {
  /** Key in the Divisions.items messages, and the section's id on the Explore page. */
  key: DivisionKey;
  icon: LucideIcon;
  /** Where to read more on the website. */
  href: string;
};

/** The eight divisions of the ecosystem, in roadmap order. */
export const divisions: Division[] = [
  { key: "community", icon: UsersRound, href: routes.public.community },
  { key: "bible", icon: BookOpen, href: routes.public.bible },
  { key: "discipleship", icon: Sprout, href: `${routes.public.bible}#growth` },
  { key: "media", icon: Clapperboard, href: routes.public.media },
  { key: "missions", icon: Globe, href: routes.public.missions },
  { key: "churches", icon: Church, href: routes.public.churches },
  { key: "communication", icon: MessageCircle, href: `${routes.public.explore}#communication` },
  { key: "administration", icon: ShieldCheck, href: `${routes.public.explore}#administration` },
];

export function getDivision(key: DivisionKey) {
  return divisions.find((division) => division.key === key)!;
}

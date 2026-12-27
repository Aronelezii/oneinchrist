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
import type homeMessages from "@/messages/en/home.json";

type DivisionKey = keyof (typeof homeMessages)["divisions"]["items"];

/** The eight divisions of the ecosystem, in roadmap order. */
export const divisions: { key: DivisionKey; icon: LucideIcon }[] = [
  { key: "community", icon: UsersRound },
  { key: "bible", icon: BookOpen },
  { key: "discipleship", icon: Sprout },
  { key: "media", icon: Clapperboard },
  { key: "missions", icon: Globe },
  { key: "churches", icon: Church },
  { key: "communication", icon: MessageCircle },
  { key: "administration", icon: ShieldCheck },
];

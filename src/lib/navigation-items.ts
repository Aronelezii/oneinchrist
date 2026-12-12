import { routes } from "@/lib/site";

/**
 * Navigation structure. Labels are translation keys in the `Navigation`
 * namespace, so this file contains no user-facing copy.
 *
 * Community, Bible and Grow are future product areas; until they launch
 * they point to the homepage sections that introduce them.
 */
export const primaryNav = [
  { key: "home", href: routes.home },
  { key: "discoverJesus", href: routes.discoverJesus },
  { key: "community", href: "/#community" },
  { key: "bible", href: "/#bible" },
  { key: "grow", href: "/#grow" },
] as const;

export const aboutNav = [
  { key: "about", href: routes.about },
  { key: "mission", href: routes.mission },
  { key: "statementOfFaith", href: routes.statementOfFaith },
  { key: "contact", href: routes.contact },
] as const;

export type PrimaryNavKey = (typeof primaryNav)[number]["key"];
export type AboutNavKey = (typeof aboutNav)[number]["key"];

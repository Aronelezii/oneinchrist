import { contentRoutes } from "@/lib/content/paths";
import { planRoutes } from "@/lib/plans/paths";
import { routes } from "@/lib/site";

/**
 * Navigation structure. Labels are translation keys in the `Navigation`
 * namespace, so this file contains no user-facing copy.
 */
export const primaryNav = [
  { key: "home", href: routes.home },
  { key: "discoverJesus", href: routes.discoverJesus },
  { key: "community", href: routes.community },
  { key: "bible", href: routes.bible },
  { key: "grow", href: routes.grow },
  { key: "churches", href: routes.churches },
] as const;

/** Pages under "Grow": a menu in the header, and listed below it on small screens. */
export const growNav = [
  { key: "grow", href: routes.grow },
  { key: "readingPlans", href: planRoutes.home },
  { key: "devotionals", href: contentRoutes.devotionals },
  { key: "articles", href: contentRoutes.articles },
] as const;

export const aboutNav = [
  { key: "about", href: routes.about },
  { key: "mission", href: routes.mission },
  { key: "statementOfFaith", href: routes.statementOfFaith },
  { key: "contact", href: routes.contact },
] as const;

export type PrimaryNavKey = (typeof primaryNav)[number]["key"];
export type AboutNavKey = (typeof aboutNav)[number]["key"];

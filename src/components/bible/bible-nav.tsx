"use client";

import {
  Bookmark,
  BookOpen,
  Highlighter,
  History,
  Landmark,
  Languages,
  LibraryBig,
  ListChecks,
  NotebookPen,
  Search,
  Sparkles,
  Sunrise,
  type LucideIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { bibleRoutes } from "@/lib/bible/paths";
import { cn } from "@/lib/utils";

const items = [
  { key: "home", icon: BookOpen },
  { key: "oldTestament", icon: Landmark },
  { key: "newTestament", icon: Sunrise },
  { key: "books", icon: LibraryBig },
  { key: "collections", icon: Sparkles },
  { key: "search", icon: Search },
  { key: "bookmarks", icon: Bookmark },
  { key: "highlights", icon: Highlighter },
  { key: "notes", icon: NotebookPen },
  { key: "history", icon: History },
  { key: "progress", icon: ListChecks },
  { key: "translations", icon: Languages },
] as const satisfies readonly { key: keyof typeof bibleRoutes; icon: LucideIcon }[];

/** Sidebar on large screens, a scrolling row on small ones. */
export function BibleNav() {
  return <BibleNavView pathname={usePathname()} />;
}

/** The same list without the current page marked (Suspense fallback). */
export function BibleNavView({ pathname }: { pathname: string }) {
  const t = useTranslations("BibleReader.nav");
  return (
    <nav aria-label={t("label")} className="-mx-4 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:-mx-6 sm:px-6 lg:mx-0 lg:overflow-visible lg:p-0">
      <ul className="flex gap-1 lg:flex-col">
        {items.map(({ key, icon: Icon }) => {
          const current = pathname === bibleRoutes[key];
          return (
            <li key={key}>
              <Link
                href={bibleRoutes[key]}
                aria-current={current ? "page" : undefined}
                className={cn(
                  "flex h-11 items-center gap-2.5 rounded-full px-4 font-heading text-[0.92rem] font-semibold whitespace-nowrap text-ink/75 transition-colors hover:bg-white hover:text-navy",
                  current && "bg-white text-navy shadow-soft",
                )}
              >
                <Icon aria-hidden="true" className={cn("size-4.5", current ? "text-blue" : "text-slate")} />
                {t(key)}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

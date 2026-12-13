"use client";

import {
  Bell,
  Bookmark,
  Compass,
  Home,
  PenSquare,
  Plus,
  Settings,
  ShieldCheck,
  UserRound,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { accountRoutes, authRoutes, memberProfilePath, socialRoutes } from "@/lib/site";
import { cn } from "@/lib/utils";

export type NavViewer = { username: string | null; isStaff: boolean; unread: number } | null;

type NavKey =
  | "feed" | "explore" | "guidelines" | "following" | "create" | "notifications" | "bookmarks"
  | "profile" | "settings" | "moderation" | "home" | "post" | "alerts" | "me" | "login";
type Item = { key: NavKey; href: string; icon: LucideIcon; badge?: number };

function itemsFor(viewer: NavViewer): Item[] {
  if (!viewer) {
    return [
      { key: "feed", href: socialRoutes.feed, icon: Home },
      { key: "explore", href: socialRoutes.explore, icon: Compass },
      { key: "guidelines", href: socialRoutes.guidelines, icon: ShieldCheck },
    ];
  }
  const items: Item[] = [
    { key: "feed", href: socialRoutes.feed, icon: Home },
    { key: "explore", href: socialRoutes.explore, icon: Compass },
    { key: "following", href: socialRoutes.following, icon: UsersRound },
    { key: "create", href: socialRoutes.create, icon: PenSquare },
    { key: "notifications", href: socialRoutes.notifications, icon: Bell, badge: viewer.unread },
    { key: "bookmarks", href: socialRoutes.bookmarks, icon: Bookmark },
    {
      key: "profile",
      href: viewer.username ? memberProfilePath(viewer.username) : accountRoutes.profile,
      icon: UserRound,
    },
    { key: "settings", href: accountRoutes.settings, icon: Settings },
  ];
  if (viewer.isStaff) items.push({ key: "moderation", href: socialRoutes.moderation, icon: ShieldCheck });
  return items;
}

function isCurrent(pathname: string, href: string) {
  if (href === socialRoutes.feed) return pathname === href || pathname === `${href}/latest`;
  return pathname === href || pathname.startsWith(`${href}/`);
}

function Badge({ count, label }: { count: number; label: string }) {
  if (count <= 0) return null;
  return (
    <>
      <span aria-hidden="true" className="ml-auto min-w-5 rounded-full bg-gold px-1.5 text-center font-heading text-xs leading-5 font-bold text-navy-deep">
        {count > 99 ? "99+" : count}
      </span>
      <span className="sr-only">{label}</span>
    </>
  );
}

/** Desktop left sidebar. */
export function SocialSideNav({ viewer }: { viewer: NavViewer }) {
  const t = useTranslations("Social.nav");
  const pathname = usePathname();
  return <SideNavList viewer={viewer} pathname={pathname} t={t} />;
}

/** Same list without the current page marked (Suspense fallback). */
export function SocialSideNavStatic({ viewer }: { viewer: NavViewer }) {
  const t = useTranslations("Social.nav");
  return <SideNavList viewer={viewer} pathname="" t={t} />;
}

function SideNavList({
  viewer,
  pathname,
  t,
}: {
  viewer: NavViewer;
  pathname: string;
  t: ReturnType<typeof useTranslations<"Social.nav">>;
}) {
  return (
    <nav aria-label={t("label")}>
      <ul className="space-y-1">
        {itemsFor(viewer).map(({ key, href, icon: Icon, badge }) => {
          const current = isCurrent(pathname, href);
          return (
            <li key={key}>
              <Link
                href={href}
                aria-current={current ? "page" : undefined}
                className={cn(
                  "flex h-11 items-center gap-3 rounded-full px-4 font-heading text-[0.95rem] font-semibold text-ink/75 transition-colors hover:bg-white hover:text-navy",
                  current && "bg-white text-navy shadow-soft",
                )}
              >
                <Icon aria-hidden="true" className={cn("size-5", current ? "text-blue" : "text-slate")} />
                {t(key)}
                {badge !== undefined && <Badge count={badge} label={t("unread", { count: badge })} />}
              </Link>
            </li>
          );
        })}
      </ul>
      {viewer && (
        <Link
          href={socialRoutes.create}
          className="mt-5 flex h-12 items-center justify-center gap-2 rounded-full bg-navy font-heading text-sm font-semibold text-white shadow-soft transition-colors hover:bg-navy-deep"
        >
          <Plus aria-hidden="true" className="size-4.5" />
          {t("newPost")}
        </Link>
      )}
      {!viewer && (
        <div className="mt-6 rounded-2xl border border-line bg-white p-5 shadow-soft">
          <p className="font-heading font-bold text-navy">{t("joinTitle")}</p>
          <p className="mt-1.5 text-sm leading-6 text-slate">{t("joinText")}</p>
          <Link
            href={authRoutes.register}
            className="mt-4 flex h-10 items-center justify-center rounded-full bg-navy font-heading text-sm font-semibold text-white hover:bg-navy-deep"
          >
            {t("joinCta")}
          </Link>
          <Link
            href={authRoutes.login}
            className="mt-2 flex h-10 items-center justify-center rounded-full font-heading text-sm font-semibold text-navy hover:bg-canvas"
          >
            {t("loginCta")}
          </Link>
        </div>
      )}
    </nav>
  );
}

/** Mobile bottom bar with the five most used destinations. */
export function SocialBottomNav({ viewer }: { viewer: NavViewer }) {
  const t = useTranslations("Social.nav");
  const pathname = usePathname();
  const profileHref = viewer?.username ? memberProfilePath(viewer.username) : viewer ? accountRoutes.profile : authRoutes.login;
  const items: Item[] = [
    { key: "home", href: socialRoutes.feed, icon: Home },
    { key: "explore", href: socialRoutes.explore, icon: Compass },
    { key: "post", href: viewer ? socialRoutes.create : `${authRoutes.login}?next=${socialRoutes.create}`, icon: Plus },
    { key: "alerts", href: viewer ? socialRoutes.notifications : `${authRoutes.login}?next=${socialRoutes.notifications}`, icon: Bell, badge: viewer?.unread ?? 0 },
    { key: viewer ? "me" : "login", href: profileHref, icon: UserRound },
  ];
  return (
    <nav
      aria-label={t("bottomLabel")}
      data-bottom-nav=""
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-lg lg:hidden"
    >
      <ul className="mx-auto grid h-16 max-w-md grid-cols-5">
        {items.map(({ key, href, icon: Icon, badge }) => {
          const current = isCurrent(pathname, href.split("?")[0]);
          const primary = key === "post";
          return (
            <li key={key} className="flex">
              <Link
                href={href}
                aria-current={current ? "page" : undefined}
                className={cn(
                  "relative flex flex-1 flex-col items-center justify-center gap-0.5 font-heading text-[0.7rem] font-semibold text-slate",
                  current && "text-navy",
                )}
              >
                {primary ? (
                  <span className="flex size-10 items-center justify-center rounded-full bg-navy text-white shadow-soft">
                    <Icon aria-hidden="true" className="size-5" />
                  </span>
                ) : (
                  <Icon aria-hidden="true" className={cn("size-5.5", current && "text-blue")} />
                )}
                <span className={primary ? "sr-only" : undefined}>{t(key)}</span>
                {badge ? (
                  <>
                    <span
                      aria-hidden="true"
                      className="absolute top-2 left-1/2 ml-1.5 min-w-4.5 rounded-full bg-gold px-1 text-center text-[0.65rem] leading-4.5 font-bold text-navy-deep"
                    >
                      {badge > 9 ? "9+" : badge}
                    </span>
                    <span className="sr-only">{t("unread", { count: badge })}</span>
                  </>
                ) : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

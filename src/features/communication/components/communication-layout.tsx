"use client";

import { SquarePen } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { LogoMark } from "@/components/brand/logo-mark";
import { BottomBar } from "@/components/layout/bottom-bar";
import { NavCount } from "@/components/layout/nav-count";
import { NavLink } from "@/components/layout/nav-link";
import { IconButton } from "@/components/ui/icon-button";
import { routes } from "@/config/routes";
import { Link } from "@/i18n/navigation";
import { useCommunicationActions } from "../hooks/use-communication";
import { useNavCounts } from "../hooks/use-nav-counts";
import { communicationNavigation } from "../navigation";

/** The narrow bar at the start of wide screens. It leaves the width to the conversations. */
function Rail() {
  const t = useTranslations();
  const counts = useNavCounts();
  return (
    <aside className="on-dark fixed inset-y-0 start-0 z-30 hidden w-rail flex-col overflow-y-auto bg-forest text-on-dark [scrollbar-width:none] lg:flex">
      <Link href={routes.platform.home} aria-label={t("Navigation.homeLink")} className="grid min-h-header shrink-0 place-items-center">
        <LogoMark className="size-8 text-sage" />
      </Link>
      <nav aria-label={t("Navigation.messagesLabel")} className="px-2 pb-4">
        <ul className="grid gap-1">
          {communicationNavigation.map(({ key, shortKey, href, except, exact, icon: Icon }) => (
            <li key={key}>
              <NavLink
                href={href}
                exact={exact}
                except={except}
                className="relative flex min-h-15 flex-col items-center justify-center gap-1 rounded-md px-1 text-center text-caption font-medium text-on-dark-muted transition-colors hover:bg-green hover:text-on-dark aria-[current=page]:bg-green aria-[current=page]:text-on-dark"
              >
                {Icon && <Icon aria-hidden="true" className="size-5.5" />}
                {t(`Navigation.items.${shortKey ?? key}`)}
                <NavCount count={counts[key]} className="absolute start-1/2 top-1 ms-2.5 bg-sage text-forest" />
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}

function NewConversationFab() {
  const t = useTranslations("Messaging.new");
  const { open } = useCommunicationActions();
  return (
    <IconButton label={t("label")} variant="primary" className="size-12 rounded-full" onClick={(event) => open({ type: "newConversation" }, event.currentTarget)}>
      <SquarePen aria-hidden="true" />
    </IconButton>
  );
}

/** Frame of every messages and connections page. */
export function CommunicationLayout({ children }: { children: ReactNode }) {
  return (
    <div className="lg:ps-rail">
      <Rail />
      {children}
    </div>
  );
}

export function CommunicationBottomBar() {
  const t = useTranslations("Navigation");
  const counts = useNavCounts();
  return (
    <BottomBar items={communicationNavigation.filter((item) => item.inBottomBar)} label={t("bottomBarLabel")} counts={counts} action={<NewConversationFab />} />
  );
}

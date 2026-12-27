"use client";

import { useTranslations } from "next-intl";
import { NavCount } from "@/components/layout/nav-count";
import { NavLink } from "@/components/layout/nav-link";
import { PageHeader } from "@/components/shared/page-header";
import { routes } from "@/config/routes";
import { useCommunication } from "../hooks/use-communication";

const pages = ["mine", "requests", "suggestions"] as const;

/** Heading and links shared by the three connections pages. */
export function ConnectionsHeader() {
  const t = useTranslations("Messaging.connections");
  const { incoming } = useCommunication();
  return (
    <>
      <PageHeader title={t("title")} description={t("description")} />
      <nav aria-label={t("tabsLabel")} className="mt-6 mb-8 overflow-x-auto border-b [scrollbar-width:none]">
        <ul className="flex gap-1">
          {pages.map((page) => (
            <li key={page}>
              <NavLink
                href={routes.connections[page]}
                exact
                className="flex min-h-11 items-center gap-2 border-b-2 border-transparent px-3.5 text-body-sm font-medium whitespace-nowrap text-ink-muted hover:text-ink focus-visible:-outline-offset-2 aria-[current=page]:border-primary aria-[current=page]:text-primary"
              >
                {t(`tabs.${page}`)}
                {page === "requests" && <NavCount count={incoming.length} />}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}

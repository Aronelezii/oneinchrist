"use client";

import { ChevronRight, HandHelping, Search, SquarePen } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { IconButton } from "@/components/ui/icon-button";
import { routes } from "@/config/routes";
import { FilterChips } from "@/features/community/components/filter-chips";
import { SearchField } from "@/features/community/components/search-field";
import { Link } from "@/i18n/navigation";
import { useCommunication, useCommunicationActions } from "../hooks/use-communication";
import { inboxSections, selectInbox, type InboxSection } from "../utils/conversations";
import { AreaMenu } from "./area-menu";
import { ConversationPreview } from "./conversation-preview";

/** The inbox: a heading, a way to narrow it down, and the conversations. Beside an open conversation, the h1 is the conversation's name. */
export function ConversationList({ heading: Heading }: { heading: "h1" | "h2" }) {
  const t = useTranslations("Messaging");
  const state = useCommunication();
  const { open } = useCommunicationActions();
  const [section, setSection] = useState<InboxSection>("all");
  const [query, setQuery] = useState("");
  const conversations = selectInbox(state, section, query);
  const searching = query.trim();

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="px-4 pt-3">
        <div className="flex min-h-11 items-center gap-1">
          <AreaMenu className="-ms-2" />
          <Heading className="text-heading-2">{t("inbox.title")}</Heading>
          <IconButton label={t("new.label")} variant="secondary" className="ms-auto" onClick={(event) => open({ type: "newConversation" }, event.currentTarget)}>
            <SquarePen aria-hidden="true" />
          </IconButton>
        </div>
        <SearchField label={t("inbox.search")} value={query} onChange={setQuery} className="mt-3" />
        <FilterChips
          size="sm"
          className="mt-2.5"
          label={t("inbox.sectionLabel")}
          value={section}
          onChange={setSection}
          options={inboxSections.map((value) => ({ value, label: t(`inbox.sections.${value}`) }))}
        />
      </div>

      <div className="mt-2 min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 pb-4 [scrollbar-width:thin]">
        {state.requests.length > 0 && section === "all" && !searching && (
          <Link
            href={routes.messages.requests}
            className="mx-1 mb-1 flex min-h-11 items-center gap-2.5 rounded-md px-2.5 text-body-sm font-medium text-primary hover:bg-surface-muted"
          >
            <HandHelping aria-hidden="true" className="size-5" />
            {t("inbox.requests", { count: state.requests.length })}
            <ChevronRight aria-hidden="true" className="ms-auto size-4 rtl:rotate-180" />
          </Link>
        )}
        {conversations.length > 0 ? (
          <ul aria-label={t("inbox.listLabel")} className="grid grid-cols-1 gap-0.5">
            {conversations.map((conversation) => (
              <li key={conversation.id}>
                <ConversationPreview conversation={conversation} />
              </li>
            ))}
          </ul>
        ) : (
          <p role="status" className="px-3 py-6 text-body-sm text-ink-muted">
            {searching ? t("inbox.noMatch", { query: searching }) : t(`inbox.empty.${section}`)}
          </p>
        )}
        {searching && (
          <Link
            href={{ pathname: routes.messages.search, query: { q: searching } }}
            className="mx-1 mt-1 flex min-h-11 items-center gap-2.5 rounded-md px-2.5 text-body-sm font-medium text-primary hover:bg-surface-muted"
          >
            <Search aria-hidden="true" className="size-5" />
            {t("inbox.searchMessages")}
          </Link>
        )}
        <p className="mt-4 px-3 text-caption text-ink-muted">{t("demo.short")}</p>
      </div>
    </div>
  );
}

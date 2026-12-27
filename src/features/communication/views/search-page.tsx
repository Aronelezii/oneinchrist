"use client";

import { Search } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState, type ReactNode } from "react";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { FilterChips } from "@/features/community/components/filter-chips";
import { SearchField } from "@/features/community/components/search-field";
import { matches } from "@/features/community/utils/search";
import { Link } from "@/i18n/navigation";
import { MemberMenu, MessageLink } from "../components/connection-actions";
import { CardGrid, ConnectionCard } from "../components/connection-card";
import { ConversationPreview } from "../components/conversation-preview";
import { ListTime } from "../components/message-time";
import { useCommunication } from "../hooks/use-communication";
import { useMessageText } from "../hooks/use-message-text";
import { conversationHref, conversationName, selectInbox } from "../utils/conversations";
import { searchCommunication, searchFilters, snippet, type MessageHit, type SearchFilter } from "../utils/search";

export function SearchPage() {
  const initial = useSearchParams().get("q") ?? "";
  return <SearchView key={initial} initialQuery={initial} />;
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-8">
      <h2 className="mb-3 text-heading-3">{title}</h2>
      {children}
    </section>
  );
}

function MessageResult({ hit: { conversation, message }, query }: { hit: MessageHit; query: string }) {
  const t = useTranslations("Messaging.search");
  const { name } = useMessageText();
  return (
    <Link
      href={`${conversationHref(conversation)}#${message.id}`}
      className="block rounded-lg border bg-surface p-4 transition-colors hover:border-primary"
    >
      <span className="flex justify-between gap-3 text-caption text-ink-muted">
        <span className="truncate">{`${name(message.author)} · ${t("inConversation", { name: conversationName(conversation) })}`}</span>
        <span className="shrink-0">
          <ListTime at={message.sentAt} />
        </span>
      </span>
      <span className="mt-1 block">{snippet(message.body, query)}</span>
    </Link>
  );
}

function SearchView({ initialQuery }: { initialQuery: string }) {
  const t = useTranslations("Messaging.search");
  const state = useCommunication();
  const [value, setValue] = useState(initialQuery);
  const [filter, setFilter] = useState<SearchFilter>("all");
  const query = value.trim();
  const results = searchCommunication(state, query);
  const shows = (part: Exclude<SearchFilter, "all">) => (filter === "all" || filter === part) && results[part].length > 0;
  const count = (["personal", "groups", "people", "messages"] as const).reduce((sum, part) => sum + (shows(part) ? results[part].length : 0), 0);

  // Ways to finish what is being typed, or places to begin.
  const terms = [...selectInbox(state, "all").slice(0, 3).map(conversationName), t("terms.psalm"), t("terms.voice"), t("terms.ruth")];
  const names = [...new Set([...selectInbox(state, "all").map(conversationName), ...terms])];
  const suggestions = (query ? names.filter((term) => matches(query, [term]) && term !== query) : terms).slice(0, 6);

  return (
    <>
      <PageHeader title={t("title")} description={t("description")} />
      <SearchField label={t("label")} placeholder={t("placeholder")} value={value} onChange={setValue} autoFocus className="mt-6" />
      {suggestions.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-x-1 text-body-sm">
          <span id="message-suggestions" className="me-1 text-ink-muted">
            {t("suggestions")}
          </span>
          <ul aria-labelledby="message-suggestions" className="contents">
            {suggestions.map((term) => (
              <li key={term}>
                <Button variant="ghost" className="px-2.5 text-primary" onClick={() => setValue(term)}>
                  {term}
                </Button>
              </li>
            ))}
          </ul>
        </div>
      )}
      <FilterChips
        className="mt-3"
        label={t("filterLabel")}
        value={filter}
        onChange={setFilter}
        options={searchFilters.map((option) => ({ value: option, label: t(`filters.${option}`) }))}
      />
      <p role="status" className="mt-6 text-body-sm text-ink-muted">
        {query && t("results", { count, query })}
      </p>

      {!query && <EmptyState icon={Search} title={t("startTitle")} description={t("startBody")} />}
      {query && count === 0 && (
        <EmptyState
          className="mt-4"
          icon={Search}
          title={t("noneTitle", { query })}
          description={t("noneBody")}
          action={
            filter !== "all" && (
              <Button variant="outline" onClick={() => setFilter("all")}>
                {t("showAll")}
              </Button>
            )
          }
        />
      )}

      {(["personal", "groups"] as const).map(
        (part) =>
          shows(part) && (
            <Section key={part} title={t(`filters.${part}`)}>
              <ul className="grid grid-cols-1 gap-1 rounded-lg border bg-surface p-1.5">
                {results[part].map((conversation) => (
                  <li key={conversation.id}>
                    <ConversationPreview conversation={conversation} />
                  </li>
                ))}
              </ul>
            </Section>
          ),
      )}
      {shows("people") && (
        <Section title={t("filters.people")}>
          <CardGrid>
            {results.people.map((member) => (
              <li key={member.id}>
                <ConnectionCard member={member} menu={<MemberMenu member={member} />}>
                  <MessageLink member={member} />
                </ConnectionCard>
              </li>
            ))}
          </CardGrid>
        </Section>
      )}
      {shows("messages") && (
        <Section title={t("filters.messages")}>
          <ul className="grid grid-cols-1 gap-2">
            {results.messages.map((hit) => (
              <li key={hit.message.id}>
                <MessageResult hit={hit} query={query} />
              </li>
            ))}
          </ul>
        </Section>
      )}
    </>
  );
}

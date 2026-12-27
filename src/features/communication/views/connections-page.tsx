"use client";

import { UserRoundPlus } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { useState } from "react";
import { ButtonLink } from "@/components/shared/button-link";
import { EmptyState } from "@/components/shared/empty-state";
import { routes } from "@/config/routes";
import { MemberPicture } from "@/features/community/components/member-picture";
import { SearchField } from "@/features/community/components/search-field";
import { getMember } from "@/features/community/data";
import { memberHref } from "@/features/community/utils/posts";
import { memberMatches } from "@/features/community/utils/search";
import { CardGrid, ConnectionCard, EmptyLine } from "../components/connection-card";
import { MemberMenu, MessageLink } from "../components/connection-actions";
import { ConnectionsHeader } from "../components/connections-header";
import { useCommunication } from "../hooks/use-communication";

export function ConnectionsPage() {
  const t = useTranslations("Messaging");
  const format = useFormatter();
  const [query, setQuery] = useState("");
  const { connections } = useCommunication();
  const people = connections.flatMap(({ member: id, since }) => {
    const member = getMember(id);
    return member ? [{ member, since: t("connections.since", { date: format.dateTime(new Date(since), "short") }) }] : [];
  });
  const found = people.filter(({ member }) => memberMatches(member, query)).sort((a, b) => a.member.name.localeCompare(b.member.name));

  return (
    <>
      <ConnectionsHeader />
      {people.length === 0 ? (
        <EmptyState
          icon={UserRoundPlus}
          title={t("connections.emptyTitle")}
          description={t("connections.emptyBody")}
          action={<ButtonLink href={routes.connections.suggestions}>{t("connections.emptyAction")}</ButtonLink>}
        />
      ) : (
        <>
          <section>
            <h2 className="mb-4 text-heading-3">{t("connections.recent")}</h2>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {people.slice(0, 3).map(({ member, since }) => (
                <li key={member.id} className="flex flex-col gap-4 rounded-lg bg-sage-soft p-4">
                  <div className="flex items-center gap-3">
                    <MemberPicture member={member} />
                    <div className="min-w-0">
                      <h3 className="truncate text-body font-medium">{member.name}</h3>
                      <p className="text-caption text-ink-muted">{since}</p>
                    </div>
                  </div>
                  <div className="self-start">
                    <MessageLink member={member} />
                  </div>
                </li>
              ))}
            </ul>
          </section>
          <section className="mt-10">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-heading-3">{t("connections.all")}</h2>
                <p role="status" className="text-caption text-ink-muted">
                  {t("connections.count", { count: found.length })}
                </p>
              </div>
              <SearchField label={t("connections.search")} value={query} onChange={setQuery} className="w-full sm:w-72" />
            </div>
            {found.length > 0 ? (
              <CardGrid>
                {found.map(({ member, since }) => (
                  <li key={member.id}>
                    <ConnectionCard member={member} detail={since} menu={<MemberMenu member={member} />}>
                      <MessageLink member={member} primary />
                      <ButtonLink variant="outline" href={memberHref(member.id)} aria-label={`${t("menu.viewProfile")}: ${member.name}`}>
                        {t("menu.viewProfile")}
                      </ButtonLink>
                    </ConnectionCard>
                  </li>
                ))}
              </CardGrid>
            ) : (
              <EmptyLine>{t("connections.noMatch", { query: query.trim() })}</EmptyLine>
            )}
          </section>
        </>
      )}
    </>
  );
}

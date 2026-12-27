"use client";

import { useFormatter, useTranslations } from "next-intl";
import { getMember } from "@/features/community/data";
import { ConnectionButton, MemberMenu } from "../components/connection-actions";
import { CardGrid, ConnectionCard, EmptyLine } from "../components/connection-card";
import { ConnectionsHeader } from "../components/connections-header";
import { useCommunication } from "../hooks/use-communication";
import type { IncomingConnection } from "../types/communication";

export function ConnectionRequestsPage() {
  const t = useTranslations("Messaging.connections");
  const { incoming, outgoing } = useCommunication();
  return (
    <>
      <ConnectionsHeader />
      <RequestSection title={t("incoming")} empty={t("incomingEmpty")} dateKey="received" requests={incoming} />
      <div className="mt-10">
        <RequestSection title={t("outgoing")} empty={t("outgoingEmpty")} dateKey="sent" requests={outgoing} />
      </div>
    </>
  );
}

type RequestSectionProps = { title: string; empty: string; dateKey: "received" | "sent"; requests: IncomingConnection[] };

function RequestSection({ title, empty, dateKey, requests }: RequestSectionProps) {
  const t = useTranslations("Messaging.connections");
  const format = useFormatter();
  return (
    <section>
      <h2 className="mb-4 text-heading-3">{title}</h2>
      {requests.length > 0 ? (
        <CardGrid>
          {requests.map(({ member: id, sentAt, note }) => {
            const member = getMember(id);
            return (
              member && (
                <li key={id}>
                  <ConnectionCard
                    member={member}
                    note={note}
                    detail={t(dateKey, { date: format.dateTime(new Date(sentAt), "short") })}
                    menu={<MemberMenu member={member} />}
                  >
                    <ConnectionButton member={member} />
                  </ConnectionCard>
                </li>
              )
            );
          })}
        </CardGrid>
      ) : (
        <EmptyLine>{empty}</EmptyLine>
      )}
    </section>
  );
}

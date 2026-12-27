"use client";

import { Waypoints } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { MemberPicture } from "@/features/community/components/member-picture";
import { SearchField } from "@/features/community/components/search-field";
import type { Member } from "@/features/community/types/community";
import { memberMatches } from "@/features/community/utils/search";
import { Link } from "@/i18n/navigation";
import { useCommunication, useCommunicationActions } from "../hooks/use-communication";
import { messageHref } from "../utils/conversations";
import { connectionStatus } from "../utils/reducer";

function People({ title, members }: { title: string; members: Member[] }) {
  const { close } = useCommunicationActions();
  if (members.length === 0) return null;
  return (
    <section className="mt-4">
      <h3 className="px-2 text-caption font-medium text-ink-muted">{title}</h3>
      <ul>
        {members.map((member) => (
          <li key={member.id}>
            <Link href={messageHref(member.id)} onClick={close} className="flex min-h-14 items-center gap-3 rounded-md px-2 py-1.5 hover:bg-surface-muted">
              <MemberPicture member={member} />
              <span className="min-w-0">
                <span className="block text-body-sm font-medium">{member.name}</span>
                <span className="block truncate text-caption text-ink-muted">{member.bio}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function NewConversation({ members }: { members: readonly Member[] }) {
  const t = useTranslations("Messaging.new");
  const state = useCommunication();
  const { open } = useCommunicationActions();
  const [query, setQuery] = useState("");
  const found = members.filter((member) => memberMatches(member, query));
  const connected = (member: Member) => connectionStatus(state, member.id) === "connected";
  return (
    <>
      <DialogTitle>{t("title")}</DialogTitle>
      <DialogDescription>{t("description")}</DialogDescription>
      <SearchField label={t("search")} value={query} onChange={setQuery} className="mt-4" />
      <Button variant="secondary" className="mt-3 self-start" onClick={() => open({ type: "createGroup" })}>
        <Waypoints aria-hidden="true" />
        {t("group")}
      </Button>
      <People title={t("connections")} members={found.filter(connected)} />
      <People title={t("others")} members={found.filter((member) => !connected(member))} />
      {found.length === 0 && (
        <p role="status" className="mt-6 text-body-sm text-ink-muted">
          {t("none")}
        </p>
      )}
    </>
  );
}

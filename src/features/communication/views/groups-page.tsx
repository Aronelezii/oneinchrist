"use client";

import { Plus, Waypoints } from "lucide-react";
import { useTranslations } from "next-intl";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { GroupCard, InvitationCard } from "../components/group-card";
import { useCommunication, useCommunicationActions } from "../hooks/use-communication";
import { byActivity, isGroup } from "../utils/conversations";

function CreateGroupButton() {
  const t = useTranslations("Messaging.groups");
  const { open } = useCommunicationActions();
  return (
    <Button onClick={(event) => open({ type: "createGroup" }, event.currentTarget)}>
      <Plus aria-hidden="true" />
      {t("create")}
    </Button>
  );
}

export function GroupsPage() {
  const t = useTranslations("Messaging.groups");
  const groups = useCommunication().conversations.filter(isGroup).sort(byActivity);
  const invitations = groups.filter(({ invitedBy }) => invitedBy);
  const joined = groups.filter(({ invitedBy }) => !invitedBy);
  return (
    <>
      <PageHeader title={t("title")} description={t("description")} actions={<CreateGroupButton />} />
      {invitations.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-4 text-heading-2">{t("invitations")}</h2>
          <div className="grid gap-4">
            {invitations.map((group) => (
              <InvitationCard key={group.id} group={group} />
            ))}
          </div>
        </section>
      )}
      <section className="mt-10">
        <h2 className="mb-4 text-heading-2">{t("yours")}</h2>
        {joined.length > 0 ? (
          <ul className="grid gap-4 md:grid-cols-2">
            {joined.map((group) => (
              <li key={group.id}>
                <GroupCard group={group} />
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState icon={Waypoints} title={t("emptyTitle")} description={t("emptyBody")} action={<CreateGroupButton />} />
        )}
      </section>
    </>
  );
}

"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { MemberPicture } from "@/features/community/components/member-picture";
import { getMember } from "@/features/community/data";
import { useCommunicationActions } from "../hooks/use-communication";
import { useCountryName } from "../hooks/use-country-name";
import type { MessageRequest } from "../types/communication";
import type { Member } from "@/features/community/types/community";
import { MemberMenu } from "./connection-actions";
import { DateText } from "./message-time";

export function RequestCard({ request }: { request: MessageRequest }) {
  const member = getMember(request.from);
  return member ? <Card request={request} member={member} /> : null;
}

/** Who wrote, what they said, and the choice to answer. */
function Card({ request, member }: { request: MessageRequest; member: Member }) {
  const t = useTranslations("Messaging");
  const country = useCountryName(member);
  const { acceptRequest, open } = useCommunicationActions();
  const { id, name } = member;
  return (
    <article className="rounded-lg border bg-surface p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <MemberPicture member={member} />
        <div className="min-w-0 flex-1">
          <h2 className="text-heading-4">
            <button
              type="button"
              onClick={(event) => open({ type: "profile", member: id }, event.currentTarget)}
              className="cursor-pointer rounded-sm text-start underline-offset-4 hover:underline"
            >
              {name}
            </button>
          </h2>
          <p className="text-caption text-ink-muted">
            {`${country} · `}
            <DateText at={request.sentAt} />
          </p>
        </div>
        <MemberMenu member={member} />
      </div>
      <p className="mt-3 text-body-sm text-ink-muted">{member.bio}</p>
      <div className="mt-4 grid gap-2">
        {request.bodies.map((body) => (
          <p key={body} className="rounded-lg rounded-es-sm bg-surface-muted px-4 py-3">
            {body}
          </p>
        ))}
      </div>
      <div className="mt-5 flex flex-wrap gap-3">
        <Button aria-label={`${t("requests.accept")}: ${name}`} onClick={() => acceptRequest(id)}>
          {t("requests.accept")}
        </Button>
        <Button
          variant="outline"
          aria-label={`${t("requests.decline")}: ${name}`}
          onClick={(event) => open({ type: "confirm", step: { kind: "declineRequest", member: id } }, event.currentTarget)}
        >
          {t("requests.decline")}
        </Button>
      </div>
    </article>
  );
}

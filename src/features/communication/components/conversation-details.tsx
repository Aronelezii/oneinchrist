"use client";

import { LogOut, Pencil, UserRoundPlus, X } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { IconButton } from "@/components/ui/icon-button";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { MemberPicture } from "@/features/community/components/member-picture";
import { getMember } from "@/features/community/data";
import { currentMemberId as me } from "@/features/community/data/demo-members";
import type { Member } from "@/features/community/types/community";
import { memberHref } from "@/features/community/utils/posts";
import { Link } from "@/i18n/navigation";
import { useCommunication, useCommunicationActions } from "../hooks/use-communication";
import { useCountryName } from "../hooks/use-country-name";
import { useMessageText } from "../hooks/use-message-text";
import { notifyLevels, type Conversation, type GroupConversation, type NotifyLevel } from "../types/communication";
import { sharedMedia } from "../utils/conversations";
import { ConversationPicture } from "./conversation-picture";
import { SharedGround } from "./member-preview";
import { AttachmentView } from "./message-item";

function Section({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="border-t px-5 py-5">
      <div className="mb-3 flex min-h-8 items-center justify-between gap-2">
        <h3 className="text-body-sm font-semibold">{title}</h3>
        {action}
      </div>
      {children}
    </section>
  );
}

function PersonAbout({ member }: { member: Member }) {
  const t = useTranslations("Messaging.profile");
  const country = useCountryName(member);
  return (
    <>
      <p className="mt-0.5 text-caption text-ink-muted">{`@${member.id} · ${country}`}</p>
      <p className="mt-3 text-body-sm">{member.bio}</p>
      <Link href={memberHref(member.id)} className="mt-1 inline-flex min-h-11 items-center text-body-sm font-medium text-primary underline-offset-4 hover:underline">
        {t("fullProfile")}
      </Link>
    </>
  );
}

function Participants({ group }: { group: GroupConversation }) {
  const t = useTranslations("Messaging");
  const { name } = useMessageText();
  const { open } = useCommunicationActions();
  const mine = group.owner === me;
  return (
    <Section
      title={t("conversation.members", { count: group.members.length })}
      action={
        mine && (
          <Button variant="ghost" size="sm" className="text-primary pointer-coarse:min-h-11" onClick={(event) => open({ type: "addMembers", groupId: group.id }, event.currentTarget)}>
            <UserRoundPlus aria-hidden="true" />
            {t("details.addMembers")}
          </Button>
        )
      }
    >
      <ul className="-mx-2">
        {group.members.map((id) => {
          const about = (
            <>
              <MemberPicture member={getMember(id) ?? null} size="sm" />
              <span className="min-w-0">
                <span className="block truncate text-body-sm">{name(id)}</span>
                {id === group.owner && <span className="block text-caption text-ink-muted">{t("details.owner")}</span>}
              </span>
            </>
          );
          return (
            <li key={id} className="flex items-center">
              {id === me ? (
                <div className="flex min-h-12 flex-1 items-center gap-3 px-2">{about}</div>
              ) : (
                <button
                  type="button"
                  onClick={(event) => open({ type: "profile", member: id }, event.currentTarget)}
                  className="flex min-h-12 min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-md px-2 text-start hover:bg-surface-muted"
                >
                  {about}
                </button>
              )}
              {mine && id !== me && (
                <IconButton
                  label={t("details.removeMember", { name: name(id) })}
                  className="text-ink-muted"
                  onClick={(event) => open({ type: "confirm", step: { kind: "removeMember", groupId: group.id, member: id } }, event.currentTarget)}
                >
                  <X aria-hidden="true" />
                </IconButton>
              )}
            </li>
          );
        })}
      </ul>
      {!mine && <p className="mt-3 text-caption text-ink-muted">{t("details.notOwner", { name: name(group.owner) })}</p>}
    </Section>
  );
}

/** Who or what the conversation is with, what was shared, and its settings. */
export function ConversationDetails({ conversation }: { conversation: Conversation }) {
  const t = useTranslations("Messaging");
  const { setNotify, togglePin, open } = useCommunicationActions();
  const { blocked } = useCommunication();
  const group = conversation.kind === "group" ? conversation : undefined;
  const member = group ? undefined : getMember(conversation.id);
  const media = sharedMedia(conversation).filter(({ message }) => !blocked.includes(message.author));
  const levels = group ? notifyLevels : notifyLevels.filter((level) => level !== "mentions");

  return (
    <div className="pb-6">
      <div className="px-5 pt-6 pb-5">
        <ConversationPicture conversation={conversation} size="lg" />
        <p className="mt-3 text-heading-3">{group?.name ?? member?.name}</p>
        {member && <PersonAbout member={member} />}
        {group && (
          <>
            <Badge className="mt-2">{t("conversation.group")}</Badge>
            {group.description && <p className="mt-3 text-body-sm">{group.description}</p>}
            {group.owner === me && (
              <Button variant="outline" className="mt-4" onClick={(event) => open({ type: "editGroup", groupId: group.id }, event.currentTarget)}>
                <Pencil aria-hidden="true" />
                {t("details.edit")}
              </Button>
            )}
          </>
        )}
      </div>
      {member && <SharedGround member={member} className="border-t px-5 py-5" />}
      {group && <Participants group={group} />}
      <Section title={t("details.media")}>
        {media.length > 0 ? (
          <ul className="grid gap-3">
            {media.map(({ message, attachment }) => (
              <li key={message.id}>
                <AttachmentView attachment={attachment} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-body-sm text-ink-muted">{t("details.mediaEmpty")}</p>
        )}
      </Section>
      <Section title={t("details.settings")}>
        <Field label={t("details.notify")}>
          <Select
            value={conversation.notify}
            onChange={(event) => setNotify(conversation.id, event.target.value as NotifyLevel)}
            options={levels.map((value) => ({ value, label: t(`details.notifyLevels.${value}`) }))}
          />
        </Field>
        {!conversation.archived && (
          <div className="mt-3">
            <Switch label={t("details.pin")} checked={conversation.pinned} onChange={() => togglePin(conversation.id)} />
          </div>
        )}
        {group && (
          <Button
            variant="outline"
            className="mt-4 text-danger enabled:hover:border-danger enabled:hover:text-danger"
            onClick={(event) => open({ type: "confirm", step: { kind: "leaveGroup", groupId: group.id } }, event.currentTarget)}
          >
            <LogOut aria-hidden="true" />
            {t("menu.leave")}
          </Button>
        )}
      </Section>
    </div>
  );
}

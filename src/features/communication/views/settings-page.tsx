"use client";

import { ShieldAlert } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { MemberPicture } from "@/features/community/components/member-picture";
import { getMember } from "@/features/community/data";
import { ConversationPicture } from "../components/conversation-picture";
import { useCommunication, useCommunicationActions } from "../hooks/use-communication";
import { notifyLevels, requestAudiences, type NotifyLevel } from "../types/communication";
import { conversationName, isListed } from "../utils/conversations";

function Section({ title, body, children }: { title: string; body?: string; children: ReactNode }) {
  return (
    <section className="border-t py-7">
      <h2 className="text-heading-3">{title}</h2>
      {body && <p className="mt-1 text-body-sm text-ink-muted">{body}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

function Row({ picture, name, action, onClick }: { picture: ReactNode; name: string; action: string; onClick: () => void }) {
  return (
    <li className="flex items-center gap-3 rounded-lg border bg-surface p-3">
      {picture}
      <span className="min-w-0 flex-1 truncate text-body-sm font-medium">{name}</span>
      <Button variant="outline" aria-label={`${action}: ${name}`} onClick={onClick}>
        {action}
      </Button>
    </li>
  );
}

export function SettingsPage() {
  const t = useTranslations("Messaging");
  const { preferences, conversations, blocked } = useCommunication();
  const { setPreferences, setNotify, unblock, open } = useCommunicationActions();
  const muted = conversations.filter((item) => item.notify === "none" && isListed(item, blocked));
  return (
    <div className="max-w-reading">
      <PageHeader title={t("settings.title")} description={t("settings.description")} />
      <div className="my-7 flex gap-3 rounded-lg bg-warning-soft p-5 text-body-sm">
        <ShieldAlert aria-hidden="true" className="size-5 shrink-0 text-warning" />
        <div>
          <h2 className="font-semibold">{t("settings.honestTitle")}</h2>
          <p className="mt-1">{t("settings.honestBody")}</p>
        </div>
      </div>

      <Section title={t("settings.requestsTitle")} body={t("settings.requestsBody")}>
        <fieldset>
          <legend className="sr-only">{t("settings.requestsTitle")}</legend>
          {requestAudiences.map((audience) => (
            <label key={audience} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-md px-2 text-body-sm hover:bg-surface-muted">
              <input
                type="radio"
                name="requests-from"
                checked={preferences.requestsFrom === audience}
                onChange={() => setPreferences({ requestsFrom: audience })}
                className="size-4 shrink-0 accent-primary"
              />
              {t(`settings.audiences.${audience}`)}
            </label>
          ))}
        </fieldset>
      </Section>

      <Section title={t("settings.groupsTitle")} body={t("settings.groupsBody")}>
        <div className="max-w-xs">
          <Select
            aria-label={t("settings.groupsTitle")}
            value={preferences.groupNotify}
            onChange={(event) => setPreferences({ groupNotify: event.target.value as NotifyLevel })}
            options={notifyLevels.map((value) => ({ value, label: t(`details.notifyLevels.${value}`) }))}
          />
        </div>
      </Section>

      <Section title={t("settings.mutedTitle")}>
        {muted.length > 0 ? (
          <ul className="grid gap-2">
            {muted.map((item) => (
              <Row
                key={item.id}
                picture={<ConversationPicture conversation={item} />}
                name={conversationName(item)}
                action={t("menu.unmute")}
                onClick={() => setNotify(item.id, "all")}
              />
            ))}
          </ul>
        ) : (
          <p className="text-body-sm text-ink-muted">{t("settings.mutedEmpty")}</p>
        )}
      </Section>

      <Section title={t("settings.blockedTitle")} body={t("settings.blockedBody")}>
        {blocked.length > 0 ? (
          <ul className="grid gap-2">
            {blocked.map((id) => (
              <Row
                key={id}
                picture={<MemberPicture member={getMember(id) ?? null} />}
                name={getMember(id)?.name ?? ""}
                action={t("menu.unblock")}
                onClick={() => unblock(id)}
              />
            ))}
          </ul>
        ) : (
          <p className="text-body-sm text-ink-muted">{t("settings.blockedEmpty")}</p>
        )}
      </Section>

      <Section title={t("settings.resetTitle")} body={t("settings.resetBody")}>
        <Button variant="outline" onClick={(event) => open({ type: "confirm", step: { kind: "reset" } }, event.currentTarget)}>
          {t("settings.reset")}
        </Button>
      </Section>
    </div>
  );
}

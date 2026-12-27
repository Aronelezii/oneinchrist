"use client";

import { Ban, Check, Ellipsis, Flag, MessageCircle, UserRoundMinus, UserRoundPlus } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef } from "react";
import { ButtonLink } from "@/components/shared/button-link";
import { Button } from "@/components/ui/button";
import { Dropdown, DropdownContent, DropdownItem, DropdownTrigger } from "@/components/ui/dropdown";
import { IconButton } from "@/components/ui/icon-button";
import type { Member } from "@/features/community/types/community";
import { useCommunication, useCommunicationActions } from "../hooks/use-communication";
import { messageHref } from "../utils/conversations";
import { connectionStatus } from "../utils/reducer";

/** Connect, answer or cancel, whichever fits. Nothing for someone already connected. */
export function ConnectionButton({ member }: { member: Member }) {
  const t = useTranslations("Messaging.connections");
  const state = useCommunication();
  const { connect, acceptConnection, declineConnection, cancelConnection } = useCommunicationActions();
  const { id, name } = member;
  switch (connectionStatus(state, id)) {
    case "none":
      return (
        <Button variant="secondary" aria-label={t("connectLabel", { name })} onClick={() => connect(id)}>
          <UserRoundPlus aria-hidden="true" />
          {t("connect")}
        </Button>
      );
    case "incoming":
      return (
        <>
          <Button aria-label={t("acceptLabel", { name })} onClick={() => acceptConnection(id)}>
            {t("accept")}
          </Button>
          <Button variant="outline" aria-label={t("declineLabel", { name })} onClick={() => declineConnection(id)}>
            {t("decline")}
          </Button>
        </>
      );
    case "outgoing":
      return (
        <Button variant="outline" aria-label={t("cancelLabel", { name })} onClick={() => cancelConnection(id)}>
          {t("cancel")}
        </Button>
      );
    default:
      return null;
  }
}

/** Remove, report and block, kept out of the way. */
export function MemberMenu({ member }: { member: Member }) {
  const t = useTranslations("Messaging");
  const trigger = useRef<HTMLButtonElement>(null);
  const state = useCommunication();
  const { open, unblock } = useCommunicationActions();
  const { id, name } = member;
  const blocked = state.blocked.includes(id);
  return (
    <Dropdown>
      <DropdownTrigger render={<IconButton ref={trigger} label={t("connections.more", { name })} />}>
        <Ellipsis aria-hidden="true" />
      </DropdownTrigger>
      <DropdownContent align="end">
        {connectionStatus(state, id) === "connected" && (
          <DropdownItem onClick={() => open({ type: "confirm", step: { kind: "removeConnection", member: id } }, trigger.current)}>
            <UserRoundMinus aria-hidden="true" />
            {t("connections.remove")}
          </DropdownItem>
        )}
        <DropdownItem tone="danger" onClick={() => open({ type: "report", target: { kind: "member", member: id } }, trigger.current)}>
          <Flag aria-hidden="true" />
          {t("menu.report")}
        </DropdownItem>
        <DropdownItem tone="danger" onClick={() => (blocked ? unblock(id) : open({ type: "confirm", step: { kind: "block", member: id } }, trigger.current))}>
          <Ban aria-hidden="true" />
          {t(blocked ? "menu.unblock" : "menu.block")}
        </DropdownItem>
      </DropdownContent>
    </Dropdown>
  );
}

export function MessageLink({ member, primary = false, onClick }: { member: Member; primary?: boolean; onClick?: () => void }) {
  const t = useTranslations("Messaging.connections");
  return (
    <ButtonLink href={messageHref(member.id)} variant={primary ? "primary" : "outline"} aria-label={t("messageLabel", { name: member.name })} onClick={onClick}>
      <MessageCircle aria-hidden="true" />
      {t("message")}
    </ButtonLink>
  );
}

type ConnectionActionsProps = { member: Member; withMessage?: boolean; withReport?: boolean };

/** Where the two people stand, and what can be done about it. */
export function ConnectionActions({ member, withMessage = false, withReport = false }: ConnectionActionsProps) {
  const t = useTranslations("Messaging");
  const state = useCommunication();
  const { unblock, close } = useCommunicationActions();
  const status = connectionStatus(state, member.id);
  const blocked = state.blocked.includes(member.id);
  return (
    <div className="flex flex-wrap items-center gap-2">
      {status === "incoming" && <p className="w-full text-body-sm font-medium">{t("connections.status.incoming")}</p>}
      {blocked ? (
        <Button variant="outline" onClick={() => unblock(member.id)}>
          {t("menu.unblock")}
        </Button>
      ) : (
        <>
          {withMessage && <MessageLink member={member} primary={status !== "incoming"} onClick={close} />}
          <ConnectionButton member={member} />
          {status === "connected" && (
            <span className="inline-flex min-h-11 items-center gap-1.5 px-1 text-body-sm text-ink-muted">
              <Check aria-hidden="true" className="size-4 text-primary" />
              {t("connections.status.connected")}
            </span>
          )}
        </>
      )}
      {withReport && <MemberMenu member={member} />}
    </div>
  );
}

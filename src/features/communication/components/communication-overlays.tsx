"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import { ReportDialog } from "@/features/community/components/report-dialog";
import { getMember } from "@/features/community/data";
import { currentMemberId as me, demoMembers } from "@/features/community/data/demo-members";
import { useCommunication, useCommunicationActions, useCommunicationOverlay, type Confirmation, type Overlay } from "../hooks/use-communication";
import type { ReportTarget } from "../types/communication";
import { isGroup } from "../utils/conversations";
import { AddMembersForm, GroupForm } from "./group-form";
import { MemberPreview } from "./member-preview";
import { NewConversation } from "./new-conversation";

function useGroup(id: string | undefined) {
  return useCommunication().conversations.filter(isGroup).find((group) => group.id === id);
}

/** Asks before anything that can't be undone. */
function ConfirmStep({ step }: { step: Confirmation }) {
  const t = useTranslations("Messaging.confirm");
  const { confirm, close } = useCommunicationActions();
  const group = useGroup("groupId" in step ? step.groupId : undefined);
  const name = "member" in step ? (getMember(step.member)?.name ?? "") : (group?.name ?? "");
  // Kept, so the name doesn't vanish while the dialog fades out after leaving.
  const [title] = useState(() => t(`${step.kind}.title`, { name }));
  return (
    <>
      <DialogTitle>{title}</DialogTitle>
      <DialogDescription>{t(`${step.kind}.body`)}</DialogDescription>
      <p className="mt-3 text-body-sm text-ink-muted">{t("demo")}</p>
      <DialogFooter>
        <Button variant="outline" autoFocus onClick={close}>
          {t("cancel")}
        </Button>
        <Button variant="danger" onClick={() => confirm(step)}>
          {t(`${step.kind}.action`)}
        </Button>
      </DialogFooter>
    </>
  );
}

function ReportStep({ target }: { target: ReportTarget }) {
  const t = useTranslations("Messaging.report");
  const { close, open } = useCommunicationActions();
  const group = useGroup(target.kind === "group" ? target.groupId : undefined);
  const { blocked } = useCommunication();
  if (target.kind === "group") return <ReportDialog title={t("group", { name: group?.name ?? "" })} onClose={close} />;
  const { member, kind } = target;
  const name = getMember(member)?.name ?? "";
  return (
    <ReportDialog
      title={t(kind, { name })}
      onClose={close}
      next={blocked.includes(member) ? undefined : { label: t("block", { name }), run: () => open({ type: "confirm", step: { kind: "block", member } }) }}
    />
  );
}

function OverlayContent({ overlay }: { overlay: Overlay }) {
  const { blocked } = useCommunication();
  const group = useGroup("groupId" in overlay ? overlay.groupId : undefined);
  const people = demoMembers.filter(({ id }) => id !== me && !blocked.includes(id));
  switch (overlay.type) {
    case "newConversation":
      return <NewConversation members={people} />;
    case "createGroup":
      return <GroupForm members={people} />;
    case "editGroup":
      return group && <GroupForm group={group} members={people} />;
    case "addMembers":
      return group && <AddMembersForm group={group} members={people} />;
    case "profile": {
      const member = getMember(overlay.member);
      return member && <MemberPreview member={member} />;
    }
    case "report":
      return <ReportStep target={overlay.target} />;
    case "confirm":
      return <ConfirmStep step={overlay.step} />;
  }
}

/** The dialogs of messages and connections, once for every page. */
export function CommunicationOverlays() {
  const t = useTranslations("Common");
  const overlay = useCommunicationOverlay();
  const { close, returnFocus } = useCommunicationActions();
  // Kept while the dialog fades out, so it doesn't empty before it is gone.
  const [last, setLast] = useState(overlay);
  const [opened, setOpened] = useState(0);
  if (overlay && overlay !== last) {
    setLast(overlay);
    setOpened(opened + 1);
  }
  return (
    <Dialog open={overlay !== null} onOpenChange={(open) => !open && close()}>
      <DialogContent closeLabel={t("close")} finalFocus={returnFocus}>
        {last && <OverlayContent key={opened} overlay={last} />}
      </DialogContent>
    </Dialog>
  );
}

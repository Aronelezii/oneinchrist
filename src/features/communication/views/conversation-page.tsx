"use client";

import { ArrowLeft, Ellipsis, Info, MessageCircleOff } from "lucide-react";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { ButtonLink } from "@/components/shared/button-link";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { IconButton } from "@/components/ui/icon-button";
import { routes } from "@/config/routes";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/cn";
import { ConversationDetails } from "../components/conversation-details";
import { ConversationMenu } from "../components/conversation-menu";
import { ConversationPicture } from "../components/conversation-picture";
import { InvitationCard } from "../components/group-card";
import { MessageComposer, MessageEditor } from "../components/message-composer";
import { MessageHistory } from "../components/message-history";
import type { MessageMode } from "../components/message-item";
import { RequestCard } from "../components/request-card";
import { demoOnline } from "../data/demo-connections";
import { useCommunication, useCommunicationActions } from "../hooks/use-communication";
import { setDetailsOpen, useDetailsOpen } from "../hooks/use-details-open";
import type { Conversation } from "../types/communication";
import { conversationName, findConversation } from "../utils/conversations";
import { connectionStatus } from "../utils/reducer";

const mainStyles = "flex min-w-0 flex-1 flex-col outline-none md:max-lg:pb-[calc(var(--spacing-bottom-nav)+env(safe-area-inset-bottom))]";

function BackLink() {
  const t = useTranslations("Messaging.chat");
  return (
    <Link href={routes.messages.inbox} aria-label={t("back")} className="grid size-11 shrink-0 place-items-center rounded-md hover:bg-surface-muted md:hidden">
      <ArrowLeft aria-hidden="true" className="size-5 rtl:rotate-180" />
    </Link>
  );
}

/** For what can't be shown as a conversation: a request, an invitation, or nothing. */
function Notice({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main id="main-content" tabIndex={-1} className={cn(mainStyles, "overflow-y-auto")}>
      <div className="flex min-h-header items-center px-2 md:hidden">
        <BackLink />
      </div>
      <div className="mx-auto my-auto w-full max-w-reading p-5 sm:p-8">
        <h1 className="sr-only">{title}</h1>
        {children}
      </div>
    </main>
  );
}

function Header({ conversation }: { conversation: Conversation }) {
  const t = useTranslations("Messaging");
  const detailsOpen = useDetailsOpen();
  const status =
    conversation.kind === "group"
      ? t("conversation.members", { count: conversation.members.length })
      : t(demoOnline.includes(conversation.id) ? "conversation.online" : "conversation.offline");
  return (
    <header className="flex min-h-header items-center gap-1 border-b bg-surface px-2 sm:px-4">
      <BackLink />
      <div className="flex min-w-0 flex-1 items-center gap-3 md:ps-1">
        <ConversationPicture conversation={conversation} />
        <div className="min-w-0">
          <h1 className="truncate text-heading-4">{conversationName(conversation)}</h1>
          <p className="truncate text-caption text-ink-muted">{status}</p>
        </div>
      </div>
      <IconButton
        label={t(detailsOpen ? "chat.hideDetails" : "chat.showDetails")}
        aria-expanded={detailsOpen}
        onClick={() => setDetailsOpen(!detailsOpen)}
        className={cn("max-xl:hidden", detailsOpen && "bg-surface-muted text-primary")}
      >
        <Info aria-hidden="true" />
      </IconButton>
      <Dialog>
        <DialogTrigger render={<IconButton label={t("chat.showDetails")} className="xl:hidden" />}>
          <Info aria-hidden="true" />
        </DialogTrigger>
        <DialogContent placement="end" closeLabel={t("chat.hideDetails")}>
          <DialogTitle className="sr-only">{t("details.title")}</DialogTitle>
          <ConversationDetails conversation={conversation} />
        </DialogContent>
      </Dialog>
      <ConversationMenu conversation={conversation}>
        <Ellipsis aria-hidden="true" />
      </ConversationMenu>
    </header>
  );
}

function Chat({ conversation }: { conversation: Conversation }) {
  const t = useTranslations("Messaging");
  const state = useCommunication();
  const { markRead, unblock } = useCommunicationActions();
  const detailsOpen = useDetailsOpen();
  const [mode, setMode] = useState<MessageMode | null>(null);
  const done = useCallback(() => setMode(null), []);
  const { id, kind } = conversation;
  const name = conversationName(conversation);
  const blocked = state.blocked.includes(id);
  const editing = mode?.type === "edit" ? mode.message : undefined;

  useEffect(() => markRead(id), [id, markRead]);

  return (
    <>
      <main id="main-content" tabIndex={-1} className={mainStyles}>
        <Header conversation={conversation} />
        <MessageHistory
          conversation={conversation}
          onMode={setMode}
          intro={
            <div className="pt-2 pb-2 text-center text-body-sm text-ink-muted">
              <p>{t(kind === "group" ? "chat.startGroup" : "chat.start", { name })}</p>
              {conversation.messages.length === 0 && <p className="mt-1">{t("chat.startHint")}</p>}
              {kind === "direct" && !blocked && connectionStatus(state, id) !== "connected" && (
                <p className="mx-auto mt-4 max-w-md rounded-md bg-surface-muted px-4 py-3">{t("chat.notConnected", { name })}</p>
              )}
            </div>
          }
        />
        <div className="border-t bg-surface max-md:pb-[env(safe-area-inset-bottom)]">
          {blocked ? (
            <div className="flex flex-wrap items-center justify-center gap-4 p-4 text-body-sm">
              <p>{t("chat.blocked", { name })}</p>
              <Button variant="outline" onClick={() => unblock(id)}>
                {t("menu.unblock")}
              </Button>
            </div>
          ) : (
            <>
              {/* Hidden rather than removed, so an unfinished message survives an edit. */}
              <div hidden={Boolean(editing)}>
                <MessageComposer conversationId={id} name={name} replyTo={mode?.type === "reply" ? mode.message : undefined} onDone={done} />
              </div>
              {editing && <MessageEditor key={editing.id} conversationId={id} name={name} message={editing} onDone={done} />}
            </>
          )}
        </div>
      </main>
      {detailsOpen && (
        <aside aria-label={t("details.title")} className="hidden w-80 shrink-0 overflow-y-auto border-s bg-surface [scrollbar-width:thin] xl:block">
          <ConversationDetails conversation={conversation} />
        </aside>
      )}
    </>
  );
}

export function ConversationPage({ id, kind }: Pick<Conversation, "id" | "kind">) {
  const t = useTranslations("Messaging");
  const state = useCommunication();
  const conversation = findConversation(state, id, kind);
  const request = kind === "direct" ? state.requests.find(({ from }) => from === id) : undefined;

  if (!conversation) {
    return (
      <Notice title={t("chat.missingTitle")}>
        <EmptyState
          icon={MessageCircleOff}
          title={t("chat.missingTitle")}
          description={t("chat.missingBody")}
          action={<ButtonLink href={routes.messages.inbox}>{t("chat.missingAction")}</ButtonLink>}
        />
      </Notice>
    );
  }
  if (request) {
    return (
      <Notice title={conversationName(conversation)}>
        <RequestCard request={request} />
      </Notice>
    );
  }
  if (conversation.kind === "group" && conversation.invitedBy) {
    return (
      <Notice title={conversation.name}>
        <InvitationCard group={conversation} />
      </Notice>
    );
  }
  return <Chat conversation={conversation} />;
}

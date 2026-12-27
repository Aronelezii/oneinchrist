"use client";

import { SquarePen } from "lucide-react";
import { useTranslations } from "next-intl";
import { LogoMark } from "@/components/brand/logo-mark";
import { Button } from "@/components/ui/button";
import { useCommunicationActions } from "../hooks/use-communication";

/** The space beside the inbox while no conversation is open. Phones show the inbox alone. */
export function InboxPage() {
  const t = useTranslations("Messaging");
  const { open } = useCommunicationActions();
  return (
    <main id="main-content" tabIndex={-1} className="hidden min-w-0 flex-1 place-items-center p-8 text-center outline-none md:grid">
      <div className="max-w-sm">
        <LogoMark className="mx-auto size-12 text-sage" />
        <h2 className="mt-5 text-heading-2">{t("inbox.chooseTitle")}</h2>
        <p className="mt-2 text-ink-muted">{t("inbox.chooseBody")}</p>
        <Button className="mt-6" onClick={(event) => open({ type: "newConversation" }, event.currentTarget)}>
          <SquarePen aria-hidden="true" />
          {t("new.label")}
        </Button>
        <p className="mt-8 text-caption text-ink-muted">{t("demo.notice")}</p>
      </div>
    </main>
  );
}

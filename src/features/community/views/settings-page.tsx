"use client";

import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { SortSelect } from "../components/sort-select";
import { useCommunity, useCommunityActions } from "../hooks/use-community";
import { saveStartTab, useStartTab } from "../hooks/use-start-tab";
import { feedTabs } from "../utils/posts";

function Setting({ title, body, children }: { title: string; body: string; children?: ReactNode }) {
  return (
    <section className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4 border-t py-6">
      <div className="min-w-0 flex-1 basis-72">
        <h2 className="text-heading-4">{title}</h2>
        <p className="mt-1 text-body-sm text-ink-muted">{body}</p>
      </div>
      {children}
    </section>
  );
}

export function SettingsPage() {
  const t = useTranslations("CommunityApp");
  const startTab = useStartTab();
  const { hidden } = useCommunity();
  const { restoreHidden, reset } = useCommunityActions();
  const { add } = useToast();
  return (
    <>
      <PageHeader title={t("settings.title")} description={t("settings.description")} className="mb-8" />
      <Setting title={t("settings.startTitle")} body={t("settings.startBody")}>
        <SortSelect
          label={t("settings.startTitle")}
          value={startTab}
          onChange={saveStartTab}
          options={feedTabs.map((value) => ({ value, label: t(`feed.tabs.${value}`) }))}
        />
      </Setting>
      <Setting title={t("settings.hiddenTitle")} body={t("settings.hiddenBody", { count: hidden.length })}>
        <Button variant="outline" disabled={hidden.length === 0} onClick={restoreHidden}>
          {t("settings.restore")}
        </Button>
      </Setting>
      <Setting title={t("settings.resetTitle")} body={t("settings.resetBody")}>
        <Button
          variant="outline"
          onClick={() => {
            reset();
            add({ title: t("settings.resetDone") });
          }}
        >
          {t("settings.reset")}
        </Button>
      </Setting>
      <Setting title={t("settings.accountTitle")} body={t("settings.accountBody")} />
    </>
  );
}

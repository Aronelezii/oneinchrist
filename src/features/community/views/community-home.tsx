"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { ButtonLink } from "@/components/shared/button-link";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { routes } from "@/config/routes";
import { CreateButton } from "../components/create-button";
import { MemberPicture } from "../components/member-picture";
import { PostList } from "../components/post-list";
import { currentMember, useCommunity } from "../hooks/use-community";
import { useStartTab } from "../hooks/use-start-tab";
import { feedTabs, selectFeed, type FeedTab } from "../utils/posts";

export function CommunityHome() {
  const t = useTranslations("CommunityApp");
  const startTab = useStartTab();
  const [chosen, setChosen] = useState<FeedTab>();
  const tab = chosen ?? startTab;
  const { posts, following } = useCommunity();
  const feed = selectFeed(posts, tab, { ...currentMember, following });

  return (
    <>
      <PageHeader title={t("feed.greeting", { name: currentMember.name.split(" ")[0] })} description={t("feed.intro")} />

      <div className="mt-6 flex items-center gap-3 rounded-lg border bg-surface p-3 sm:p-4">
        <MemberPicture member={currentMember} className="max-sm:hidden" />
        <div className="flex flex-1 flex-wrap gap-2">
          <CreateButton className="max-sm:basis-full" />
          <CreateButton kind="prayer" variant="secondary" className="max-sm:flex-1">
            {t("createLabels.prayer")}
          </CreateButton>
          <CreateButton kind="testimony" variant="secondary" className="max-sm:flex-1">
            {t("createLabels.testimony")}
          </CreateButton>
        </div>
      </div>

      <Tabs value={tab} onValueChange={(value) => setChosen(value as FeedTab)} className="mt-6">
        <TabsList aria-label={t("feed.tabsLabel")} className="-mx-5 px-5 [scrollbar-width:none] sm:mx-0 sm:px-0">
          {feedTabs.map((value) => (
            <TabsTrigger key={value} value={value}>
              {t(`feed.tabs.${value}`)}
            </TabsTrigger>
          ))}
        </TabsList>
        {/* One panel, replaced at once, so two lists never show together. */}
        <TabsContent key={tab} value={tab}>
          <PostList
            posts={feed}
            empty={
              <EmptyState
                title={t("feed.emptyTitle")}
                description={t(tab === "following" ? "feed.emptyFollowing" : "feed.emptyOther")}
                action={tab === "following" && <ButtonLink href={routes.community.discover}>{t("feed.findPeople")}</ButtonLink>}
              />
            }
          />
        </TabsContent>
      </Tabs>
    </>
  );
}

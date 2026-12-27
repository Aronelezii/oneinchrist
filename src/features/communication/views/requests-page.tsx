"use client";

import { HandHelping } from "lucide-react";
import { useTranslations } from "next-intl";
import { ArrowLink } from "@/components/shared/arrow-link";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { routes } from "@/config/routes";
import { RequestCard } from "../components/request-card";
import { useCommunication } from "../hooks/use-communication";

export function RequestsPage() {
  const t = useTranslations("Messaging.requests");
  const { requests } = useCommunication();
  return (
    <div className="max-w-reading">
      <PageHeader title={t("title")} description={t("description")} />
      {requests.length > 0 ? (
        <ul className="mt-8 grid gap-4">
          {requests.map((request) => (
            <li key={request.from}>
              <RequestCard request={request} />
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState className="mt-8" icon={HandHelping} title={t("emptyTitle")} description={t("emptyBody")} />
      )}
      <div className="mt-6">
        <ArrowLink href={routes.messages.settings}>{t("preferences")}</ArrowLink>
      </div>
    </div>
  );
}

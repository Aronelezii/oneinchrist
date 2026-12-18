"use client";

import { CloudOff } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect } from "react";
import { ButtonLink } from "@/components/shared/button-link";
import { Container } from "@/components/shared/container";
import { EmptyState } from "@/components/social/empty-state";
import { Button } from "@/components/ui/button";
import { bibleRoutes } from "@/lib/bible/paths";

/** Shown when a Bible page could not be loaded. */
export default function BibleError({ error, retry }: { error: unknown; retry: () => void }) {
  const t = useTranslations("BibleReader.failure");
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <div className="min-h-[70vh] bg-canvas">
      <Container className="max-w-3xl py-16">
        <EmptyState
          icon={CloudOff}
          tone="error"
          title={t("title")}
          action={
            <>
              <Button onClick={() => retry()}>{t("retry")}</Button>
              <ButtonLink href={bibleRoutes.home} size="default" variant="outline">
                {t("home")}
              </ButtonLink>
            </>
          }
        >
          {t("text")}
        </EmptyState>
      </Container>
    </div>
  );
}

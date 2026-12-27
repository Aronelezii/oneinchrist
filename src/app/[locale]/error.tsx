"use client";

import { useTranslations } from "next-intl";
import { useEffect } from "react";
import { Container } from "@/components/shared/container";
import { ErrorState } from "@/components/shared/error-state";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  const t = useTranslations("Common.error");

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main id="main-content">
      <Container width="content" className="py-16 sm:py-24">
        <ErrorState
          headingLevel="h1"
          title={t("title")}
          description={t("description")}
          action={<Button onClick={retry}>{t("action")}</Button>}
        />
      </Container>
    </main>
  );
}

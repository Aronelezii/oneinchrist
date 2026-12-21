"use client";

import { CloudOff } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect } from "react";
import { ButtonLink } from "@/components/shared/button-link";
import { Container } from "@/components/shared/container";
import { EmptyState } from "@/components/social/empty-state";
import { Button } from "@/components/ui/button";

/**
 * Shown when an account or sign-in page, or a form on it, fails unexpectedly
 * — for example when the connection drops while a form is being submitted.
 * No internal error details are shown.
 */
export function AuthErrorBoundary({ error, retry }: { error: unknown; retry: () => void }) {
  const t = useTranslations("Auth.errorBoundary");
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
              <ButtonLink href="/" size="default" variant="outline">
                {t("home")}
              </ButtonLink>
            </>
          }
        >
          {t("body")}
        </EmptyState>
      </Container>
    </div>
  );
}

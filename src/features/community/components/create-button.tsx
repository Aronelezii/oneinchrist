"use client";

import { Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { Button, type ButtonProps } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { useCommunityActions } from "../hooks/use-community";
import type { PostKind } from "../types/community";

/** Opens the composer, already set to a kind of post. */
export function CreateButton({ kind = "general", children, ...props }: Omit<ButtonProps, "onClick"> & { kind?: PostKind; children?: ReactNode }) {
  const t = useTranslations("CommunityApp");
  const { open } = useCommunityActions();
  return (
    <Button onClick={(event) => open({ type: "composer", kind }, event.currentTarget)} {...props}>
      {children ?? (
        <>
          <Plus aria-hidden="true" />
          {t("create")}
        </>
      )}
    </Button>
  );
}

/** The round button in the middle of the bottom bar. */
export function CreateFab() {
  const t = useTranslations("CommunityApp");
  const { open } = useCommunityActions();
  return (
    <IconButton
      label={t("create")}
      variant="primary"
      className="size-12 rounded-full"
      onClick={(event) => open({ type: "composer", kind: "general" }, event.currentTarget)}
    >
      <Plus aria-hidden="true" />
    </IconButton>
  );
}

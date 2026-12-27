"use client";

import { Check, Copy } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useCopyLink } from "../hooks/use-copy-link";
import type { Post } from "../types/community";

export function ShareDialog({ post }: { post: Post }) {
  const t = useTranslations("CommunityApp.share");
  const { copy, getLink } = useCopyLink(post);
  const [result, setResult] = useState<"copied" | "failed">();
  const input = useRef<HTMLInputElement>(null);

  async function onCopy() {
    const copied = await copy();
    setResult(copied ? "copied" : "failed");
    if (!copied) input.current?.select();
  }

  return (
    <>
      <DialogTitle>{t("title")}</DialogTitle>
      <DialogDescription>{t(post.local ? "descriptionLocal" : "description")}</DialogDescription>
      <Field label={t("linkLabel")} className="mt-5">
        <Input ref={input} readOnly value={getLink()} onFocus={(event) => event.target.select()} />
      </Field>
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
        <Button onClick={onCopy}>
          {result === "copied" ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
          {t("copy")}
        </Button>
        <p role="status" className="text-body-sm font-medium text-success">
          {result && t(result)}
        </p>
      </div>
    </>
  );
}

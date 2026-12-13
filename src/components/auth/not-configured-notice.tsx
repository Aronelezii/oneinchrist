import { useTranslations } from "next-intl";
import { FormAlert } from "@/components/forms/form-alert";
import { isSupabaseConfigured } from "@/lib/supabase/env";

/** Explains that accounts are unavailable when Supabase is not configured. */
export function NotConfiguredNotice({ className }: { className?: string }) {
  const t = useTranslations("Auth.notConfigured");
  if (isSupabaseConfigured()) return null;
  return (
    <FormAlert tone="info" title={t("title")} className={className}>
      {t("body")}
    </FormAlert>
  );
}

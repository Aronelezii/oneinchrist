"use client";

import { LoaderCircle, LogOut } from "lucide-react";
import { useTranslations } from "next-intl";
import { useFormStatus } from "react-dom";
import { signOutAction } from "@/lib/auth/actions";
import { cn } from "@/lib/utils";

function LogoutSubmit({ className, showIcon }: { className?: string; showIcon: boolean }) {
  const t = useTranslations("Auth.logout");
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} aria-disabled={pending || undefined} className={className}>
      {showIcon &&
        (pending ? (
          <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
        ) : (
          <LogOut aria-hidden="true" className="size-4" />
        ))}
      {pending ? t("pending") : t("label")}
    </button>
  );
}

/**
 * Logs out through a Server Action: the session is revoked on the server and
 * its cookies cleared before the redirect, so nothing depends on client state.
 * Server Actions only accept same-origin POST requests (Next.js checks the
 * Origin header), which protects this form against cross-site requests.
 */
export function LogoutButton({
  className,
  formClassName,
  showIcon = true,
}: {
  className?: string;
  formClassName?: string;
  showIcon?: boolean;
}) {
  return (
    <form action={signOutAction} className={formClassName}>
      <LogoutSubmit
        showIcon={showIcon}
        className={cn(
          "inline-flex items-center gap-2 font-heading text-sm font-semibold text-navy transition-colors hover:text-blue disabled:opacity-70",
          className,
        )}
      />
    </form>
  );
}

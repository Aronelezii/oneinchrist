"use client";

import { Toast as BaseToast } from "@base-ui/react/toast";
import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { IconButton } from "./icon-button";

export const useToast = BaseToast.useToastManager;

function ToastList() {
  const t = useTranslations("Common");
  const { toasts } = useToast();
  return toasts.map((toast) => (
    <BaseToast.Root
      key={toast.id}
      toast={toast}
      className="on-dark rounded-lg bg-forest text-on-dark shadow-overlay transition duration-200 data-ending-style:opacity-0 data-limited:hidden data-starting-style:translate-y-3 data-starting-style:opacity-0"
    >
      <BaseToast.Content className="flex items-center gap-3 py-2 ps-5 pe-2">
        <div className="min-w-0 flex-1 py-1.5">
          <BaseToast.Title className="text-body-sm font-semibold" />
          <BaseToast.Description className="text-body-sm text-on-dark-muted" />
        </div>
        <BaseToast.Action className="min-h-11 shrink-0 cursor-pointer rounded-md px-3 text-body-sm font-semibold underline underline-offset-4 hover:bg-green" />
        <BaseToast.Close render={<IconButton label={t("close")} className="text-on-dark enabled:hover:bg-green" />}>
          <X aria-hidden="true" />
        </BaseToast.Close>
      </BaseToast.Content>
    </BaseToast.Root>
  ));
}

/** Short confirmations that leave by themselves. Call useToast().add below this. */
export function ToastProvider({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <BaseToast.Provider limit={1} timeout={7000}>
      {children}
      <BaseToast.Portal>
        <BaseToast.Viewport className={cn("fixed inset-x-4 bottom-6 z-60 mx-auto max-w-md outline-none sm:start-auto sm:end-6", className)}>
          <ToastList />
        </BaseToast.Viewport>
      </BaseToast.Portal>
    </BaseToast.Provider>
  );
}

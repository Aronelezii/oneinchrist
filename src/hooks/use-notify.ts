"use client";

import { useCallback } from "react";
import { useToast } from "@/components/ui/toast";

export type NotifyOptions = { description?: string; action?: { label: string; run: () => void } };

/** Shows a short confirmation. Its action closes it first. */
export function useNotify() {
  const { add, close } = useToast();
  return useCallback(
    (title: string, { description, action }: NotifyOptions = {}) => {
      const id: string = add({
        title,
        description,
        actionProps: action && {
          children: action.label,
          onClick: () => {
            close(id);
            action.run();
          },
        },
      });
    },
    [add, close],
  );
}

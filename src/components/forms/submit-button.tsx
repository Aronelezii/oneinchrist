"use client";

import { LoaderCircle } from "lucide-react";
import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Submit button that shows a spinner and blocks double submits while pending. */
export function SubmitButton({
  children,
  pendingLabel,
  className,
  variant,
  size = "lg",
  pending: forcedPending,
}: {
  children: React.ReactNode;
  pendingLabel: string;
  className?: string;
  variant?: React.ComponentProps<typeof Button>["variant"];
  size?: React.ComponentProps<typeof Button>["size"];
  pending?: boolean;
}) {
  const status = useFormStatus();
  const pending = forcedPending ?? status.pending;
  return (
    <Button
      type="submit"
      size={size}
      variant={variant}
      disabled={pending}
      aria-disabled={pending || undefined}
      className={cn("disabled:opacity-80", className)}
    >
      {pending && <LoaderCircle aria-hidden="true" className="size-4.5 animate-spin" />}
      {pending ? pendingLabel : children}
    </Button>
  );
}

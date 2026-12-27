import { LoaderCircle } from "lucide-react";
import type { ReactNode } from "react";

export type LoadingStateProps = {
  label: string;
  /** Skeletons shaped like the coming content. Without them a spinner is shown. */
  children?: ReactNode;
  className?: string;
};

export function LoadingState({ label, children, className }: LoadingStateProps) {
  return (
    <div role="status" className={className}>
      {children ? (
        <>
          <span className="sr-only">{label}</span>
          {children}
        </>
      ) : (
        <span className="flex items-center gap-3 text-ink-muted">
          <LoaderCircle aria-hidden="true" className="size-5 animate-spin text-primary" />
          {label}
        </span>
      )}
    </div>
  );
}

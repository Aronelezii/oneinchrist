import { StateMessage, type StateMessageProps } from "./state-message";

/** Shown when there is nothing to list yet. Say what will appear and how to begin. */
export function EmptyState(props: StateMessageProps) {
  return <StateMessage tone="neutral" {...props} />;
}

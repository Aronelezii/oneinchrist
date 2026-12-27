import { CircleAlert } from "lucide-react";
import { StateMessage, type StateMessageProps } from "./state-message";

/** Shown when something failed. Announced to screen readers. */
export function ErrorState({ icon = CircleAlert, ...props }: StateMessageProps) {
  return <StateMessage tone="danger" role="alert" icon={icon} {...props} />;
}

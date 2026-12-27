import type { EventMessage, Message, TextMessage } from "../types/communication";

type Extras = Partial<Pick<TextMessage, "attachment" | "reactions" | "edited">> & {
  /** Position of the message this one answers. */
  replyTo?: number;
};

/** One line of a demo conversation: who, when, what. */
export type Line = [author: string, at: string, body: string, extras?: Extras] | [author: string, at: string, event: Pick<EventMessage, "event" | "member">];

/** Gives every line an id, "miriam_okafor-0" and so on. Times are written without their seconds and zone. */
export function buildMessages(conversation: string, lines: readonly Line[]): Message[] {
  return lines.map(([author, at, content, extras], index) => {
    const base = { id: `${conversation}-${index}`, author, sentAt: `${at}:00Z` };
    if (typeof content !== "string") return { ...base, kind: "event", ...content };
    const { replyTo, reactions = {}, ...rest } = extras ?? {};
    return { ...base, kind: "text", body: content, reactions, ...rest, ...(replyTo !== undefined && { replyTo: `${conversation}-${replyTo}` }) };
  });
}

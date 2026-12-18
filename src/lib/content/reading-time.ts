import { proseOf } from "./scripture";
import type { ContentItem } from "./types";

const wordsPerMinute = 200;

/** Estimated minutes to read a piece, including the passages it quotes. */
export function readingMinutes(item: ContentItem) {
  const words = proseOf(item).join(" ").split(/\s+/).length;
  const quoted = (item.kind === "devotional" ? item.reflection : item.sections.flatMap((s) => s.blocks)).filter(
    (b) => b.type === "scripture",
  ).length;
  // A quoted passage is about 45 words; a devotional also opens with one.
  return Math.max(1, Math.round((words + 45 * (quoted + (item.kind === "devotional" ? 1 : 0))) / wordsPerMinute));
}

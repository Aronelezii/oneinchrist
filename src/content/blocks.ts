import { scripture } from "@/lib/content/scripture";
import type { ContentBlock } from "@/lib/content/types";

/** Short forms for writing content files. */
export const p = (text: string): ContentBlock => ({ type: "paragraph", text });
export const list = (...items: string[]): ContentBlock => ({ type: "list", items });
/** A quoted passage. Only the reference is written; the words come from the Bible text. */
export const quote = (code: string): ContentBlock => ({ type: "scripture", reference: scripture(code) });

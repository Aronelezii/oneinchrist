import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * tailwind-merge has to know our type scale; otherwise it reads "text-body-sm"
 * as a colour and drops it when a text colour follows.
 */
const merge = extendTailwindMerge({
  extend: {
    theme: {
      text: ["display", "title", "heading-1", "heading-2", "heading-3", "heading-4", "body-lg", "body", "body-sm", "caption"],
      shadow: ["raised", "overlay"],
      container: ["page", "content", "reading"],
      spacing: ["header", "sidebar", "bottom-nav"],
    },
  },
});

/** Joins class names; when two conflict, the later one wins. */
export function cn(...inputs: ClassValue[]) {
  return merge(clsx(inputs));
}

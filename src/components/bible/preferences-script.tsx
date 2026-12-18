"use client";

import { preferenceRange, readingThemes } from "@/lib/bible/constants";
import { PREFERENCES_KEY } from "./preferences";

/**
 * Applies the saved theme and text size while the HTML is parsed, so a dark
 * page never flashes white. Must be a direct child of the reader element.
 * It only copies known values into data attributes.
 */
const script = `try{var p=JSON.parse(localStorage.getItem(${JSON.stringify(PREFERENCES_KEY)})||"null"),e=document.currentScript.parentElement;if(p){if(${JSON.stringify(readingThemes)}.indexOf(p.theme)>=0)e.dataset.theme=p.theme;[["size",p.fontSize,${preferenceRange.fontSize.max}],["spacing",p.lineSpacing,${preferenceRange.lineSpacing.max}],["width",p.width,${preferenceRange.width.max}]].forEach(function(a){if(Number.isInteger(a[1])&&a[1]>=0&&a[1]<=a[2])e.dataset[a[0]]=a[1]})}}catch(_){}`;

export function PreferencesScript() {
  return (
    <script
      // Browsers only run scripts that arrive with the HTML; after that React
      // keeps the element inert.
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: script }}
    />
  );
}

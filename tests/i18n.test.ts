import { describe, expect, it } from "vitest";
import { activeLocales, defaultLocale, localeDefinitions } from "@/i18n/config";
import { mergeMessages } from "@/i18n/merge-messages";
import { translations } from "@/messages";

describe("languages", () => {
  it("has English on as the default", () => {
    expect(defaultLocale).toBe("en");
    expect(activeLocales).toContain("en");
  });
  it("prepares the six launch languages", () => {
    expect(localeDefinitions.map((l) => l.code)).toEqual(["en", "sq", "sv", "de", "es", "fr"]);
  });
  it("has messages for every language that is switched on", () => {
    for (const locale of activeLocales) {
      if (locale !== defaultLocale) expect(translations[locale], locale).toBeDefined();
    }
  });
});

it("falls back to English for missing keys only", () => {
  expect(mergeMessages({ a: "A", nested: { b: "B", c: "C" } }, { nested: { b: "Bé" } })).toEqual({
    a: "A",
    nested: { b: "Bé", c: "C" },
  });
});

import { expect, it } from "vitest";
import { cn } from "@/lib/cn";
import { getInitials } from "@/lib/initials";

it("keeps a type size and a text colour together", () => {
  expect(cn("text-body-sm text-ink", "text-danger")).toBe("text-body-sm text-danger");
  expect(cn("text-body", "text-heading-1")).toBe("text-heading-1");
});

it("makes initials from names of any length", () => {
  expect(getInitials("Ana Maria Hoxha")).toBe("AH");
  expect(getInitials("  Çelik ")).toBe("Ç");
  expect(getInitials("")).toBe("");
});

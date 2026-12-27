import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { divisions } from "@/config/divisions";
import { footerNavigation, legalNavigation, publicNavigation } from "@/config/navigation";
import { indexedRoutes, routes } from "@/config/routes";
import { validateContact } from "@/features/contact/validate";
import { globeGrid } from "@/lib/globe";
import messages from "@/messages/en";

const pageFile = (href: string) => `src/app/[locale]/(public)${href === "/" ? "" : href}/page.tsx`;

describe("website pages", () => {
  it.each(Object.values(routes.public))("%s exists", (href) => {
    expect(existsSync(pageFile(href))).toBe(true);
  });

  it("links from menus and divisions only to known addresses", () => {
    const known: string[] = [...Object.values(routes.public), routes.platform.home];
    const items = [...publicNavigation, ...legalNavigation, ...footerNavigation.flatMap((group) => group.items), ...divisions];
    for (const { href } of items) expect(known).toContain(href.split("#")[0]);
  });

  it("leaves internal pages out of the sitemap", () => {
    expect(indexedRoutes).not.toContain(routes.public.designSystem);
    expect(indexedRoutes).toHaveLength(12);
  });

  it("gives every page its own search title and a description that fits", () => {
    const { About, Bible, Churches, Community, Contact, Explore, Home, Legal, Media, Mission, Missions } = messages;
    const pages = [About, Bible, Churches, Community, Contact, Explore, Home, Legal.privacy, Legal.terms, Media, Mission, Missions];
    expect(new Set(pages.map((page) => page.metaTitle)).size).toBe(pages.length);
    for (const page of pages) expect(page.metaDescription.length).toBeLessThanOrEqual(160);
  });
});

describe("contact form", () => {
  const valid = { name: "Ana", email: "ana@example.com", subject: "Hello", message: "A question for you." };

  it("accepts complete input", () => {
    expect(validateContact(valid)).toEqual({});
  });
  it("names every empty field, and treats spaces as empty", () => {
    expect(validateContact({ name: " ", email: "", subject: "", message: "  " })).toEqual({
      name: "nameRequired",
      email: "emailRequired",
      subject: "subjectRequired",
      message: "messageRequired",
    });
  });
  it.each(["ana", "ana@", "ana@example", "ana b@example.com"])("rejects the address %s", (email) => {
    expect(validateContact({ ...valid, email })).toEqual({ email: "emailInvalid" });
  });
  it("asks for more than a few letters", () => {
    expect(validateContact({ ...valid, message: "Hi" })).toEqual({ message: "messageShort" });
  });
});

it("says the contact form sends nothing for as long as it is a demo", () => {
  expect(readFileSync("src/features/contact/contact-form.tsx", "utf8")).not.toMatch(/fetch\(|action=/);
  expect(messages.Contact.form.done.title).toMatch(/not sent/);
});

it("draws the globe inside its circle", () => {
  const points = [...globeGrid().matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map(([, x, y]) => Math.hypot(Number(x), Number(y)));
  expect(points.length).toBeGreaterThan(100);
  expect(Math.max(...points)).toBeLessThanOrEqual(100.2);
});

import { describe, expect, it } from "vitest";
import { adminNavigation, platformNavigation, publicNavigation } from "@/config/navigation";
import { communicationNavigation } from "@/features/communication/navigation";
import { communityNavigation } from "@/features/community/navigation";
import { isCurrentPath, visibleItems } from "@/lib/navigation";

describe("visibleItems", () => {
  it("shows items that need no permission to everyone", () => {
    expect(visibleItems(platformNavigation)).toHaveLength(platformNavigation.length);
  });
  it("hides administration without the permission", () => {
    expect(visibleItems(adminNavigation)).toEqual([]);
    expect(visibleItems(adminNavigation, ["admin.access"])).toHaveLength(adminNavigation.length);
  });
});

describe("isCurrentPath", () => {
  it("matches a page and the pages below it", () => {
    expect(isCurrentPath("/bible", "/bible")).toBe(true);
    expect(isCurrentPath("/bible/john", "/bible")).toBe(true);
    expect(isCurrentPath("/bibles", "/bible")).toBe(false);
  });
  it("can match one page only", () => {
    expect(isCurrentPath("/admin/people", "/admin", true)).toBe(false);
  });
  it("leaves out pages that another item claims", () => {
    const current = (path: string) => communicationNavigation.filter(({ href, exact, except }) => isCurrentPath(path, href, exact, except)).map(({ key }) => key);
    expect(current("/messages")).toEqual(["messages"]);
    expect(current("/messages/grace_kim")).toEqual(["messages"]);
    expect(current("/messages/groups/bible-study")).toEqual(["groups"]);
    expect(current("/messages/requests")).toEqual(["messageRequests"]);
    expect(current("/connections/suggestions")).toEqual(["connections"]);
  });
  it("does not treat the home page as the parent of everything", () => {
    expect(isCurrentPath("/bible", "/")).toBe(false);
  });
});

it("lists the platform areas in the agreed order", () => {
  expect(platformNavigation.map((item) => item.key)).toEqual([
    "home", "community", "bible", "grow", "media", "missions", "churches", "messages", "profile",
  ]);
});

it("uses each key and address once per menu", () => {
  for (const items of [publicNavigation, platformNavigation, communityNavigation, communicationNavigation, adminNavigation]) {
    expect(new Set(items.map((i) => i.key)).size).toBe(items.length);
    expect(new Set(items.map((i) => i.href)).size).toBe(items.length);
  }
});

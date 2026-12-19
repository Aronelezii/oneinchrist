import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { readingPlans } from "@/content/plans";
import { planCategories } from "@/content/plans/categories";
import { books, booksIn } from "@/lib/bible/books";
import { photos } from "@/lib/images";
import { chaptersOf, coverageOf, dayLabel, dayMinutes, parsePassage, passageCode, versesIn } from "@/lib/plans/passages";
import {
  dashboardOf,
  emptyPlanDevice,
  isLocalDate,
  localDate,
  monthWeeks,
  normalizePlanDevice,
  planStats,
  readingStreak,
  shiftMonth,
  withDay,
  withReflection,
  withRestarted,
  withSavedPlan,
  withStarted,
  withoutPlan,
} from "@/lib/plans/progress";
import { browsePlans, getPlanCategories, getPlansIn, getRecommendedPlans, isMissingPlan } from "@/lib/plans/repository";
import { spread } from "@/lib/plans/schedule";
import { summaryOf, type ReadingPlan } from "@/lib/plans/types";
import messages from "@/messages/en.json";

const plan = (slug: string) => readingPlans.find((p) => p.slug === slug)!;
const chapterList = (p: ReadingPlan) => p.days.flatMap((d) => d.passages.flatMap((x) => chaptersOf(x).map((c) => `${x.book}.${c}`)));
const allChapters = (list: readonly (typeof books)[number][]) =>
  list.flatMap((b) => Array.from({ length: b.chapters }, (_, i) => `${b.id}.${i + 1}`));
const names = (key: string) => (key === "psalm" ? "Psalm" : (messages.BibleBooks.names as Record<string, string>)[key.slice(6)]);

describe("demonstration plans", () => {
  it("include the ten plans asked for, and every kind of experience", () => {
    for (const [slug, days] of [
      ["new-testament-in-90-days", 90],
      ["complete-bible-in-one-year", 365],
      ["gospel-of-john-in-21-days", 21],
      ["psalms-in-30-days", 30],
      ["proverbs-in-31-days", 31],
      ["life-of-jesus-in-30-days", 30],
      ["prayer-and-faith-in-14-days", 14],
      ["foundations-of-christianity", 30],
      ["christmas-advent-bible-plan", 25],
      ["understanding-romans", 20],
      ["bible-story-in-order", 90],
      ["old-testament-in-180-days", 180],
    ] as const) {
      expect(plan(slug)?.days.length, slug).toBe(days);
    }
    expect(new Set(readingPlans.map((p) => p.experience)).size).toBe(7);
  });

  it("are complete, labelled as samples and have valid addresses", () => {
    expect(new Set(readingPlans.map((p) => p.slug)).size).toBe(readingPlans.length);
    for (const p of readingPlans) {
      expect(p.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      expect(["category", "my-plans"]).not.toContain(p.slug);
      expect(p.status).toBe("demo");
      expect(photos[p.cover.photo]).toBeDefined();
      expect(isLocalDate(p.addedOn)).toBe(true);
      for (const list of [p.description, p.audience, p.learn, p.objectives, p.questions]) expect(list.length).toBeGreaterThan(0);
      expect(p.days.map((d) => d.day)).toEqual(p.days.map((_, i) => i + 1));
      for (const c of p.categories) expect(planCategories.some((x) => x.slug === c), c).toBe(true);
      // Scripture is never written out in a plan, only referred to.
      expect(JSON.stringify([p.description, p.instructions, p.questions, p.days])).not.toMatch(/[“”]/);
    }
  });

  it("belong to the category of their length", () => {
    for (const days of [30, 90, 180, 365]) {
      for (const p of readingPlans) expect(p.categories.includes(`${days}-day`), p.slug).toBe(p.days.length === days);
    }
  });

  it("only use passages that are in the bundled Bible text", () => {
    const text = new Map<string, string>();
    for (const p of readingPlans) {
      for (const day of p.days) {
        expect(day.passages.length).toBeGreaterThan(0);
        for (const passage of day.passages) {
          expect(parsePassage(passageCode(passage))).toEqual(passage);
          if (!text.has(passage.book)) text.set(passage.book, readFileSync(`data/bible/web/${passage.book}.json`, "utf8"));
          const chapters = (JSON.parse(text.get(passage.book)!) as { chapters: unknown[] }).chapters;
          for (const chapter of chaptersOf(passage)) expect(chapters[chapter - 1], passageCode(passage)).toBeTruthy();
        }
      }
    }
  });

  it("read whole books completely, once and in order", () => {
    expect(chapterList(plan("complete-bible-in-one-year"))).toEqual(allChapters(books));
    expect(chapterList(plan("new-testament-in-90-days"))).toEqual(allChapters(booksIn("new")));
    expect(chapterList(plan("old-testament-in-180-days"))).toEqual(allChapters(booksIn("old")));
    expect(chapterList(plan("psalms-in-30-days"))).toEqual(allChapters(books.filter((b) => b.id === "PSA")));
    expect(chapterList(plan("gospel-of-john-in-21-days"))).toEqual(allChapters(books.filter((b) => b.id === "JHN")));
    expect(plan("proverbs-in-31-days").days.map((d) => d.passages)).toEqual(
      Array.from({ length: 31 }, (_, i) => [parsePassage(`PRO.${i + 1}`)]),
    );
    const romans = plan("understanding-romans").days.flatMap((d) => d.passages);
    expect(romans.reduce((n, p) => n + versesIn(p), 0)).toBe(
      versesIn({ book: "ROM", chapter: 1, endChapter: 16, verse: null, endVerse: null }),
    );
  });

  it("keep daily readings to a realistic length", () => {
    for (const p of readingPlans) {
      const longest = Math.max(...p.days.map(dayMinutes));
      expect(longest, p.slug).toBeLessThanOrEqual(p.difficulty === "easy" ? 12 : p.difficulty === "moderate" ? 25 : 35);
    }
  });

  it("describe their coverage from the schedule", () => {
    expect(coverageOf(plan("complete-bible-in-one-year"))).toEqual({ kind: "bible" });
    expect(coverageOf(plan("new-testament-in-90-days"))).toEqual({ kind: "new" });
    expect(coverageOf(plan("old-testament-in-180-days"))).toEqual({ kind: "old" });
    expect(coverageOf(plan("understanding-romans"))).toEqual({ kind: "books", books: ["ROM"] });
    expect(coverageOf(plan("life-of-jesus-in-30-days")).kind).toBe("count");
  });
});

describe("passages", () => {
  it("rejects anything that does not exist", () => {
    for (const code of ["MAT.29", "MAT.1-29", "MAT.2-1", "MAT.2-2", "LUK.2.60", "LUK.2.5-5", "LUK.2.1-99", "XXX.1", "MAT", "MAT.0", "mat.1", "MAT.1-2.3"]) {
      expect(parsePassage(code), code).toBeNull();
    }
  });

  it("names them as readers write them", () => {
    const label = (codes: string) =>
      dayLabel(names, { day: 1, title: null, questions: [], passages: codes.split(" ").map((c) => parsePassage(c)!) });
    expect(label("MAT.1-2")).toBe("Matthew 1–2");
    expect(label("MAT.28 MRK.1")).toBe("Matthew 28, Mark 1");
    expect(label("LUK.1.26-38")).toBe("Luke 1:26–38");
    expect(label("PSA.23")).toBe("Psalm 23");
    expect(label("PSA.1-5")).toBe("Psalms 1–5");
    expect(label("JUD.1")).toBe("Jude");
  });

  it("shares chapters out evenly, with something to read every day", () => {
    const days = spread(["PSA"], 30);
    expect(days).toHaveLength(30);
    for (const d of days) expect(d.passages.length).toBeGreaterThan(0);
    expect(spread(["JHN"], 21).map((d) => d.passages[0].chapter)).toEqual(Array.from({ length: 21 }, (_, i) => i + 1));
    expect(spread(["JHN"], 1)[0].passages).toEqual([parsePassage("JHN.1-21")]);
    expect(() => spread(["JHN"], 22)).toThrow();
  });
});

describe("progress", () => {
  const complete = (days: number[], date = "2026-12-01") => ({
    startedOn: "2026-12-01",
    completed: Object.fromEntries(days.map((d) => [d, date])),
  });
  const range = (n: number) => Array.from({ length: n }, (_, i) => i + 1);

  it("matches the example: 24 of 90 days is 26.7%", () => {
    const stats = planStats(90, complete(range(24)), "2026-12-24");
    expect(stats).toMatchObject({ completed: 24, remaining: 66, percent: 26.7, currentDay: 25, finished: false, finishedOn: null });
  });

  it("is only 100% and finished when every day is completed", () => {
    expect(planStats(365, complete(range(364)), null)).toMatchObject({ percent: 99.7, finished: false, currentDay: 365 });
    expect(planStats(5000, complete(range(4999)), null).percent).toBe(99.9);
    expect(planStats(3, { startedOn: "2026-12-01", completed: { 1: "2026-12-01", 2: "2026-12-05", 3: "2026-12-03" } }, null)).toMatchObject({
      percent: 100,
      finished: true,
      currentDay: null,
      finishedOn: "2026-12-05",
    });
    expect(planStats(30, undefined, "2026-12-01")).toMatchObject({ completed: 0, percent: 0, currentDay: 1, startedOn: null });
  });

  it("continues at the first day that was skipped, and ignores days the plan does not have", () => {
    expect(planStats(5, complete([1, 3, 4]), null).currentDay).toBe(2);
    expect(planStats(5, complete([1, 2, 99]), null)).toMatchObject({ completed: 2, percent: 40 });
  });

  it("counts days in a row up to today or yesterday", () => {
    expect(readingStreak(["2026-12-17", "2026-12-18", "2026-12-19"], "2026-12-19")).toBe(3);
    expect(readingStreak(["2026-12-17", "2026-12-18"], "2026-12-19")).toBe(2);
    expect(readingStreak(["2026-12-16", "2026-12-17"], "2026-12-19")).toBe(0);
    expect(readingStreak(["2026-12-31", "2027-01-01"], "2027-01-01")).toBe(2);
    // Across the change to and from summer time.
    expect(readingStreak(["2026-03-28", "2026-03-29", "2026-03-30"], "2026-03-30")).toBe(3);
    expect(readingStreak(["2026-12-19"], null)).toBe(0);
    expect(readingStreak([], "2026-12-19")).toBe(0);
  });

  it("starts, completes, undoes, restarts and removes", () => {
    const today = "2026-12-19";
    const started = withStarted(emptyPlanDevice, "a", "2026-12-18");
    expect(withStarted(started, "a", today)).toBe(started);
    const read = withDay(started, "a", 1, true, today);
    expect(read.plans.a).toEqual({ startedOn: "2026-12-18", completed: { 1: today } });
    expect(withDay(read, "a", 1, false, today).plans.a.completed).toEqual({});
    expect(withDay(emptyPlanDevice, "b", 4, true, today).plans.b).toEqual({ startedOn: today, completed: { 4: today } });
    expect(withRestarted(read, "a", today).plans.a).toEqual({ startedOn: today, completed: {} });
    expect(withoutPlan(read, "a").plans).toEqual({});
    expect(emptyPlanDevice.plans).toEqual({});
    expect(withSavedPlan(withSavedPlan(read, "a", true), "a", true).saved).toEqual(["a"]);
    expect(withSavedPlan(withSavedPlan(read, "a", true), "a", false).saved).toEqual([]);
    const noted = withReflection(read, "a", 1, "  Thank you  ");
    expect(noted.reflections).toEqual({ "a/1": "Thank you" });
    expect(withReflection(noted, "a", 1, " ").reflections).toEqual({});
  });

  it("puts the dashboard together", () => {
    const plans = [
      { slug: "a", title: "A", days: 2 },
      { slug: "b", title: "B", days: 3 },
      { slug: "c", title: "C", days: 3 },
    ];
    let device = withDay(emptyPlanDevice, "a", 1, true, "2026-12-17");
    device = withDay(device, "a", 2, true, "2026-12-18");
    device = withDay(device, "b", 1, true, "2026-12-18");
    device = withStarted(device, "c", "2026-12-19");
    device = withStarted(device, "gone", "2026-12-19");
    device = withSavedPlan(withSavedPlan(device, "b", true), "gone", true);
    const board = dashboardOf(device, plans, "2026-12-19");
    expect(board.active.map((p) => p.plan.slug)).toEqual(["c", "b"]);
    expect(board.finished.map((p) => p.plan.slug)).toEqual(["a"]);
    expect(board.saved.map((p) => p.slug)).toEqual(["b"]);
    expect(board.history.map((h) => `${h.slug}${h.day}`)).toEqual(["a2", "b1", "a1"]);
    expect(board.streak).toBe(2);
    expect(board.dates.get("2026-12-18")).toBe(2);
  });

  it("ignores damaged data", () => {
    expect(normalizePlanDevice(null)).toEqual(emptyPlanDevice);
    expect(
      normalizePlanDevice({
        plans: {
          good: { startedOn: "2026-12-01", completed: { 1: "2026-12-01", 2: "2026-13-40", x: "2026-12-01", 999: "2026-12-01" } },
          "../bad": { startedOn: "2026-12-01", completed: {} },
          undated: { completed: { 1: "2026-12-01" } },
        },
        saved: ["good", "good", 4, "Bad Slug"],
        reflections: { "good/1": "ok", "good/0": "no", good: "no", "good/2": 7 },
        reminder: { enabled: "yes", time: "25:00", frequency: "hourly", days: [9], timeZone: "Mars/Base" },
      }),
    ).toEqual({
      ...emptyPlanDevice,
      plans: { good: { startedOn: "2026-12-01", completed: { 1: "2026-12-01" } } },
      saved: ["good"],
      reflections: { "good/1": "ok" },
    });
    expect(
      normalizePlanDevice({ reminder: { enabled: true, time: "21:30", frequency: "custom", days: [7, 1, 1], timeZone: "Europe/Tirane" } }).reminder,
    ).toEqual({ enabled: true, time: "21:30", frequency: "custom", days: [1, 7], timeZone: "Europe/Tirane" });
  });

  it("uses the reader's own calendar", () => {
    expect(localDate(new Date(2026, 0, 5, 23, 59))).toBe("2026-01-05");
    const december = monthWeeks("2026-12");
    expect(december[0]).toEqual([null, "2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04", "2026-12-05", "2026-12-06"]);
    expect(december.flat().filter(Boolean)).toHaveLength(31);
    expect(monthWeeks("2028-02").flat().filter(Boolean)).toHaveLength(29);
    expect(shiftMonth("2026-12", 1)).toBe("2027-01");
    expect(shiftMonth("2026-01", -1)).toBe("2025-12");
  });
});

describe("finding plans", () => {
  it("has at least one plan in every category, with correct counts", async () => {
    for (const c of await getPlanCategories()) {
      expect(c.count, c.slug).toBeGreaterThan(0);
      expect((await getPlansIn(c.slug)).length).toBe(c.count);
    }
  });

  it("searches and filters", async () => {
    const slugs = async (filter: Parameters<typeof browsePlans>[0]) => (await browsePlans(filter)).items.map((p) => p.slug);
    expect((await slugs({ q: "romans" }))[0]).toBe("understanding-romans");
    expect(await slugs({ q: "zacchaeus" })).toEqual(["big-bible-stories-for-families"]);
    expect(await slugs({ q: "advent", category: "family" })).toEqual(["christmas-advent-bible-plan"]);
    expect(await slugs({ q: "zebra" })).toEqual([]);
    expect(await slugs({ q: "x" })).toEqual([]);
    const [first, second] = [await browsePlans({}), await browsePlans({ page: 2 })];
    expect(first.total).toBe(readingPlans.length);
    expect(new Set([...first.items, ...second.items]).size).toBe(readingPlans.length);
    expect((await browsePlans({ page: 99 })).page).toBe(first.pages);
  });

  it("recommends other plans", async () => {
    const list = await getRecommendedPlans(plan("psalms-in-30-days"), 3);
    expect(list).toHaveLength(3);
    expect(list.map((p) => p.slug)).toContain("proverbs-in-31-days");
    expect(list.map((p) => p.slug)).not.toContain("psalms-in-30-days");
    expect(summaryOf(list[0])).toEqual({ slug: list[0].slug, title: list[0].title, days: list[0].days.length });
  });

  it("knows which addresses do not exist", () => {
    const base = "/reading-plans";
    for (const path of ["", "/", "/my-plans", "/psalms-in-30-days", "/psalms-in-30-days/", "/psalms-in-30-days/day/30", "/category/family"]) {
      expect(isMissingPlan(base + path), path).toBe(false);
    }
    expect(isMissingPlan("/bible/john")).toBe(false);
    for (const path of ["/nope", "/category", "/category/nope", "/category/family/x", "/psalms-in-30-days/day", "/psalms-in-30-days/day/31", "/psalms-in-30-days/day/0", "/psalms-in-30-days/day/01", "/psalms-in-30-days/day/1/x", "/psalms-in-30-days/x", "/my-plans/x"]) {
      expect(isMissingPlan(base + path), path).toBe(true);
    }
  });
});

import type { ReadingPlan } from "@/lib/plans/types";
import { chronologicalPlan } from "./chronological";
import { lifeOfJesusPlans } from "./life-of-jesus";
import { topicalPlans } from "./topical";
import { wholeBookPlans } from "./whole-books";

/**
 * Demonstration reading plans. The passages are checked against the Bible
 * text by the code, but no editor has reviewed the schedules or the wording.
 * Read through lib/plans/repository.ts only.
 */
export const readingPlans: readonly ReadingPlan[] = [...wholeBookPlans, ...lifeOfJesusPlans, ...topicalPlans, chronologicalPlan];

import type { ReadingPlan } from "@/lib/plans/types";
import { useCoverageLabel } from "./plan-card";

/** Coverage as text, for passing to a component that runs in the browser. */
export function PlanCoverage({ plan }: { plan: ReadingPlan }) {
  return useCoverageLabel()(plan);
}

import type { LocalDate } from "./progress";

/**
 * Shapes for reading a plan together, for a later phase. Only the "planned"
 * section of the landing page refers to them: there are no groups yet, and no
 * progress is shared. They use the same plan slugs and day numbers as
 * personal progress, so a group's day and a member's day are the same day.
 */
export type PlanGroup = {
  id: string;
  name: string;
  planSlug: string;
  /** Day 1 of the plan for everyone in the group. */
  startsOn: LocalDate;
  /** Weekdays the group reads on; 1 is Monday. */
  readingDays: number[];
  createdBy: string;
};

export type PlanGroupMember = {
  groupId: string;
  userId: string;
  role: "leader" | "member";
  joinedOn: LocalDate;
  /** Members choose whether the group sees which days they completed. Off by default. */
  sharesProgress: boolean;
};

export type SharedReflection = {
  id: string;
  groupId: string;
  day: number;
  authorId: string;
  text: string;
  createdAt: string;
};

/** Totals only: never a ranking of members. */
export type PlanGroupStats = {
  groupId: string;
  members: number;
  currentDay: number;
  /** Of the members who share their progress. */
  completedCurrentDay: number;
};

export const plannedGroupFeatures = ["plan", "schedule", "progress", "members", "reflections", "statistics"] as const;

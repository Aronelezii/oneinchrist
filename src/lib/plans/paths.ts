/** Addresses of the Bible reading plans. */
export const planRoutes = {
  home: "/reading-plans",
  /** The reader's own plans. It takes the place of a plan's slug, so no plan may be called this. */
  dashboard: "/reading-plans/my-plans",
} as const;

export const planPath = (slug: string) => `${planRoutes.home}/${slug}`;
export const planDayPath = (slug: string, day: number) => `${planPath(slug)}/day/${day}`;
export const planCategoryPath = (slug: string) => `${planRoutes.home}/category/${slug}`;

/** Addresses of the Bible section. Passages are built in reference.ts. */
export const bibleRoutes = {
  home: "/bible",
  books: "/bible/books",
  oldTestament: "/bible/old-testament",
  newTestament: "/bible/new-testament",
  collections: "/bible/collections",
  search: "/bible/search",
  translations: "/bible/translations",
  bookmarks: "/bible/bookmarks",
  highlights: "/bible/highlights",
  notes: "/bible/notes",
  history: "/bible/history",
  progress: "/bible/progress",
} as const;

/** Private: only for signed-in members, about their own data. */
export const privateBibleRoutes = [
  bibleRoutes.bookmarks,
  bibleRoutes.highlights,
  bibleRoutes.notes,
  bibleRoutes.history,
  bibleRoutes.progress,
] as const;

export const publicBibleRoutes = [
  bibleRoutes.books,
  bibleRoutes.oldTestament,
  bibleRoutes.newTestament,
  bibleRoutes.collections,
  bibleRoutes.search,
  bibleRoutes.translations,
] as const;

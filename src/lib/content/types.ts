import type { BookId } from "@/lib/bible/books";
import type { PhotoId } from "@/lib/images";

/**
 * Models of the devotionals and articles platform. They hold plain data only,
 * so the same shapes can later be loaded from database tables that editors
 * manage in the administration area (see repository.ts).
 */

/** A passage, in the app's reference numbering. The words always come from the Bible text itself. */
export type ScriptureReference = {
  book: BookId;
  chapter: number;
  /** Null for a whole chapter. */
  verse: number | null;
  endVerse: number | null;
};

/** A photo from the registry in lib/images.ts, which holds its source, credit and alt text. */
export type ContentImage = { photo: PhotoId };

/**
 * "demo": sample text that shows how the platform works. It is labelled as
 * such everywhere and kept out of search engines.
 * "published": reviewed and approved by the editorial team.
 */
export type ContentStatus = "demo" | "published";

export type ContentKind = "devotional" | "article";

export type Category = {
  slug: string;
  name: string;
  description: string;
};

export type Author = {
  slug: string;
  name: string;
  /** Null shows the author's initials. Only use a photo of the author, with permission. */
  image: ContentImage | null;
  bio: string;
  /** Topics the author writes about. Not qualifications. */
  interests: string[];
  status: ContentStatus;
};

/**
 * A piece of running text. Paragraphs and list items may cite a passage as
 * [[ROM.8.26]], which becomes a link with the passage's name.
 */
export type ContentBlock =
  | { type: "paragraph"; text: string }
  | { type: "list"; items: string[] }
  | { type: "scripture"; reference: ScriptureReference };

export type ContentSection = {
  /** Anchor of the section, unique within the piece. */
  id: string;
  heading: string;
  blocks: ContentBlock[];
};

type ContentBase = {
  slug: string;
  title: string;
  subtitle: string;
  /** One or two sentences for cards and search engines. */
  description: string;
  cover: ContentImage;
  /** Slug of the author. */
  author: string;
  /** Category slugs; the first is the main one. */
  categories: [string, ...string[]];
  /** YYYY-MM-DD. */
  publishedAt: string;
  /** BCP 47 language of the text. */
  language: string;
  status: ContentStatus;
  /** Shown first on the landing page. */
  featured?: boolean;
  /** Editors' order in the "popular" list, until there are reading figures. Lower comes first. */
  popularRank?: number;
};

export type Devotional = ContentBase & {
  kind: "devotional";
  /** The passage the devotional is about, quoted at the top. */
  scripture: ScriptureReference;
  reflection: ContentBlock[];
  application: string[];
  questions: string[];
  prayer: string;
};

export type Article = ContentBase & {
  kind: "article";
  introduction: ContentBlock[];
  sections: ContentSection[];
  /** For further reading, besides the passages cited in the text. */
  relatedPassages: ScriptureReference[];
};

export type ContentItem = Devotional | Article;

/**
 * Types for the `public` schema, matching supabase/migrations.
 * Once a Supabase project exists, this file can be regenerated with:
 *   npx supabase gen types typescript --project-id <id> > src/lib/supabase/database.types.ts
 */

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type AppRole = "member" | "church_leader" | "ministry" | "moderator" | "admin" | "super_admin";
export type ProfileVisibility = "public" | "members" | "private";
export type AccountStatus = "active" | "suspended" | "deactivated";
export type PostCategory =
  | "faith"
  | "testimonies"
  | "bible_verses"
  | "encouragement"
  | "prayer_encouragement"
  | "bible_study"
  | "worship"
  | "christian_living"
  | "evangelism"
  | "questions";
export type PostType = "text" | "image" | "bible_verse" | "testimony";
export type PostVisibility = "public" | "followers" | "private";
export type ContentStatus = "published" | "pending_review" | "hidden" | "removed";
export type ReportTarget = "post" | "comment" | "profile";
export type ReportReason = "harassment" | "hate" | "spam" | "impersonation" | "sexual" | "misinformation" | "scam" | "other";
export type ReportStatus = "open" | "dismissed" | "actioned";
export type ModerationActionType =
  | "dismiss_report"
  | "hide_post"
  | "remove_post"
  | "restore_post"
  | "hide_comment"
  | "remove_comment"
  | "restore_comment"
  | "restrict_account"
  | "lift_restriction";
export type AppealStatus = "open" | "upheld" | "reversed";

export type MediaItem = { path: string; alt: string | null; width: number | null; height: number | null };

/** Row returned by public.get_feed (composite type public.feed_post). */
export type FeedPostRow = {
  id: string;
  author_id: string;
  author_username: string | null;
  author_name: string;
  author_avatar_path: string | null;
  content: string;
  category: PostCategory;
  post_type: PostType;
  visibility: PostVisibility;
  status: ContentStatus;
  verse_reference: string | null;
  like_count: number;
  comment_count: number;
  created_at: string;
  edited_at: string | null;
  liked_by_me: boolean;
  bookmarked_by_me: boolean;
  is_own: boolean;
  media: MediaItem[];
  cursor_at: string | null;
};

export type CommentRow = {
  id: string;
  post_id: string;
  parent_comment_id: string | null;
  author_id: string;
  author_username: string | null;
  author_name: string;
  author_avatar_path: string | null;
  content: string;
  status: ContentStatus;
  reply_count: number;
  created_at: string;
  edited_at: string | null;
  is_own: boolean;
};

export type ProfileCardRow = {
  id: string;
  username: string;
  full_name: string;
  avatar_path: string | null;
  bio: string | null;
  country: string | null;
  city: string | null;
  joined_at: string;
  visibility: ProfileVisibility;
  indexable: boolean;
  is_owner: boolean;
  follower_count: number;
  following_count: number;
  post_count: number;
  viewer_follows: boolean;
  follows_viewer: boolean;
  viewer_blocked: boolean;
  viewer_muted: boolean;
};

export type PersonRow = {
  id: string;
  username: string;
  full_name: string;
  avatar_path: string | null;
  viewer_follows: boolean;
};

export type NotificationRow = {
  id: string;
  type: string;
  title: string | null;
  body: string | null;
  link: string | null;
  is_read: boolean;
  created_at: string;
  actor_username: string | null;
  actor_name: string | null;
  actor_avatar_path: string | null;
  post_id: string | null;
  post_excerpt: string | null;
  comment_id: string | null;
  comment_excerpt: string | null;
  action: ModerationActionType | null;
  action_reason: string | null;
};

export type ModerationReportRow = {
  id: string;
  target_type: ReportTarget;
  target_id: string;
  reason: ReportReason;
  details: string | null;
  status: ReportStatus;
  created_at: string;
  resolved_at: string | null;
  resolution_note: string | null;
  reporter_username: string | null;
  target_user_id: string | null;
  target_username: string | null;
  target_name: string | null;
  target_content: string | null;
  target_status: ContentStatus | null;
  target_post_id: string | null;
  target_media: { path: string; alt: string | null }[];
  open_reports_on_target: number;
};

export type ModerationHistoryRow = {
  id: string;
  action: ModerationActionType;
  target_type: ReportTarget;
  target_id: string;
  reason: string | null;
  created_at: string;
  moderator_username: string | null;
  target_username: string | null;
};

export type AppealQueueRow = {
  id: string;
  action_id: string;
  action: ModerationActionType;
  action_reason: string | null;
  target_type: ReportTarget;
  target_id: string;
  message: string;
  created_at: string;
  username: string | null;
  moderator_username: string | null;
};

export type MyModerationActionRow = {
  id: string;
  target_type: ReportTarget;
  target_id: string;
  action: ModerationActionType;
  reason: string | null;
  created_at: string;
  appeal_status: AppealStatus | null;
};

export type SafetyListRow = {
  kind: "blocked" | "muted";
  id: string;
  username: string | null;
  full_name: string;
  avatar_path: string | null;
  created_at: string;
};

export type BibleTestament = "old" | "new";
export type BibleHighlightColor = "yellow" | "green" | "blue" | "pink" | "purple";
export type BibleProgressStatus = "read" | "completed";
export type BibleReadingTheme = "light" | "sepia" | "dark";

type BiblePlace = { book_id: string; chapter_number: number };
type BibleNoteRow = BiblePlace & {
  id: string;
  user_id: string;
  verse_number: number | null;
  title: string;
  content: string;
  created_at: string;
  updated_at: string;
};
type BiblePreferenceValues = {
  user_id: string;
  translation_id: string;
  font_size: number;
  line_spacing: number;
  reading_width: number;
  reading_theme: BibleReadingTheme;
};

type Table<Row, Insert = never, Update = never> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: [];
};

type Fn<Args, Returns> = { Args: Args; Returns: Returns };

export type Database = {
  public: {
    Tables: {
      bible_translations: Table<{
        id: string;
        name: string;
        abbreviation: string;
        language_code: string;
        copyright_owner: string | null;
        license_information: string;
        attribution_text: string;
        provider: string;
        source_url: string | null;
        supported_regions: string;
        is_active: boolean;
        created_at: string;
      }>;
      bible_books: Table<{
        id: string;
        name: string;
        abbreviation: string;
        testament: BibleTestament;
        book_order: number;
        chapter_count: number;
        verse_counts: number[];
      }>;
      user_bible_preferences: Table<
        BiblePreferenceValues & { id: string; updated_at: string },
        BiblePreferenceValues,
        Partial<BiblePreferenceValues>
      >;
      user_bible_bookmarks: Table<
        BiblePlace & {
          id: string;
          user_id: string;
          translation_id: string;
          verse_number: number;
          label: string | null;
          created_at: string;
        },
        BiblePlace & { user_id: string; translation_id: string; verse_number: number; label?: string | null },
        { label?: string | null }
      >;
      user_bible_highlights: Table<
        BiblePlace & {
          id: string;
          user_id: string;
          translation_id: string;
          verse_number: number;
          color: BibleHighlightColor;
          created_at: string;
          updated_at: string;
        },
        BiblePlace & { user_id: string; translation_id: string; verse_number: number; color: BibleHighlightColor },
        { color?: BibleHighlightColor }
      >;
      user_bible_notes: Table<
        BibleNoteRow,
        BiblePlace & { user_id: string; verse_number?: number | null; title?: string; content: string },
        { title?: string; content?: string }
      >;
      user_bible_reading_history: Table<
        BiblePlace & { id: string; user_id: string; translation_id: string; last_opened_at: string },
        BiblePlace & { user_id: string; translation_id: string },
        { translation_id?: string }
      >;
      user_bible_reading_progress: Table<
        BiblePlace & {
          id: string;
          user_id: string;
          status: BibleProgressStatus;
          completed_at: string | null;
          created_at: string;
          updated_at: string;
        },
        BiblePlace & { user_id: string; status: BibleProgressStatus },
        { status?: BibleProgressStatus }
      >;
      profiles: {
        Row: {
          id: string;
          username: string | null;
          /** Derived from first_name and last_name by a trigger. */
          full_name: string;
          first_name: string;
          last_name: string | null;
          /** IANA time zone, validated by the database. */
          timezone: string;
          /** Read-only for users. */
          account_status: AccountStatus;
          avatar_path: string | null;
          bio: string | null;
          country: string | null;
          city: string | null;
          onboarding_completed_at: string | null;
          terms_accepted_at: string | null;
          privacy_accepted_at: string | null;
          created_at: string;
          updated_at: string;
          follower_count: number;
          following_count: number;
          post_count: number;
          restricted_until: string | null;
        };
        Insert: never;
        Update: {
          username?: string | null;
          first_name?: string;
          last_name?: string | null;
          timezone?: string;
          avatar_path?: string | null;
          bio?: string | null;
          country?: string | null;
          city?: string | null;
          onboarding_completed_at?: string | null;
        };
        Relationships: [];
      };
      user_settings: {
        Row: {
          user_id: string;
          profile_visibility: ProfileVisibility;
          show_bio: boolean;
          show_country: boolean;
          discoverable: boolean;
          email_notifications: boolean;
          in_app_notifications: boolean;
          preferred_language: string;
          interests: string[];
          created_at: string;
          updated_at: string;
        };
        Insert: never;
        Update: {
          profile_visibility?: ProfileVisibility;
          show_bio?: boolean;
          show_country?: boolean;
          discoverable?: boolean;
          email_notifications?: boolean;
          in_app_notifications?: boolean;
          preferred_language?: string;
          interests?: string[];
        };
        Relationships: [];
      };
      user_roles: {
        Row: {
          id: number;
          user_id: string;
          role: AppRole;
          granted_by: string | null;
          created_at: string;
        };
        Insert: never;
        Update: never;
        Relationships: [];
      };
      notifications: {
        Row: {
          id: string;
          user_id: string;
          type: string;
          title: string | null;
          body: string | null;
          link: string | null;
          is_read: boolean;
          read_at: string | null;
          created_at: string;
          actor_id: string | null;
          post_id: string | null;
          comment_id: string | null;
          action_id: string | null;
        };
        Insert: {
          user_id: string;
          type: string;
          title: string;
          body?: string | null;
          link?: string | null;
        };
        Update: {
          is_read?: boolean;
          read_at?: string | null;
        };
        Relationships: [];
      };
      posts: Table<
        {
          id: string;
          user_id: string;
          content: string;
          category: PostCategory;
          post_type: PostType;
          visibility: PostVisibility;
          status: ContentStatus;
          verse_reference: string | null;
          like_count: number;
          comment_count: number;
          created_at: string;
          updated_at: string;
          edited_at: string | null;
        },
        {
          user_id: string;
          content: string;
          category: PostCategory;
          post_type: PostType;
          visibility: PostVisibility;
          verse_reference?: string | null;
        },
        {
          content?: string;
          category?: PostCategory;
          post_type?: PostType;
          visibility?: PostVisibility;
          verse_reference?: string | null;
        }
      >;
      post_media: Table<
        {
          id: string;
          post_id: string;
          user_id: string;
          storage_path: string;
          media_type: string;
          alt_text: string | null;
          width: number | null;
          height: number | null;
          position: number;
          created_at: string;
        },
        {
          post_id: string;
          user_id: string;
          storage_path: string;
          media_type: string;
          alt_text?: string | null;
          width?: number | null;
          height?: number | null;
          position: number;
        },
        { alt_text?: string | null }
      >;
      likes: Table<{ id: number; post_id: string; user_id: string; created_at: string }, { post_id: string; user_id: string }>;
      comments: Table<
        {
          id: string;
          post_id: string;
          user_id: string;
          parent_comment_id: string | null;
          content: string;
          status: ContentStatus;
          reply_count: number;
          created_at: string;
          updated_at: string;
          edited_at: string | null;
        },
        { post_id: string; user_id: string; parent_comment_id?: string | null; content: string },
        { content?: string }
      >;
      follows: Table<
        { id: number; follower_id: string; following_id: string; created_at: string },
        { follower_id: string; following_id: string }
      >;
      bookmarks: Table<{ id: number; user_id: string; post_id: string; created_at: string }, { user_id: string; post_id: string }>;
      blocks: Table<{ blocker_id: string; blocked_id: string; created_at: string }, { blocker_id: string; blocked_id: string }>;
      mutes: Table<{ muter_id: string; muted_id: string; created_at: string }, { muter_id: string; muted_id: string }>;
      reports: Table<
        {
          id: string;
          reporter_id: string | null;
          target_type: ReportTarget;
          target_id: string;
          target_user_id: string | null;
          reason: ReportReason;
          details: string | null;
          status: ReportStatus;
          created_at: string;
          resolved_at: string | null;
        },
        { reporter_id: string; target_type: ReportTarget; target_id: string; reason: ReportReason; details?: string | null }
      >;
      moderation_appeals: Table<
        {
          id: string;
          action_id: string;
          user_id: string;
          message: string;
          status: AppealStatus;
          created_at: string;
          resolved_at: string | null;
        },
        { action_id: string; user_id: string; message: string }
      >;
    };
    Views: { [_ in never]: never };
    Functions: {
      get_public_profile: {
        Args: { p_username: string };
        Returns: {
          username: string;
          full_name: string;
          avatar_path: string | null;
          bio: string | null;
          country: string | null;
          city: string | null;
          joined_at: string;
          visibility: ProfileVisibility;
          indexable: boolean;
          is_owner: boolean;
        }[];
      };
      username_available: {
        Args: { p_username: string };
        Returns: boolean;
      };
      set_user_role: {
        Args: { p_target: string; p_role: AppRole; p_grant: boolean };
        Returns: undefined;
      };
      current_user_has_role: {
        Args: { p_role: AppRole };
        Returns: boolean;
      };
      current_user_is_staff: {
        Args: Record<string, never>;
        Returns: boolean;
      };
      current_user_is_admin: Fn<Record<string, never>, boolean>;
      get_feed: Fn<
        {
          p_feed: string;
          p_limit?: number;
          p_before_at?: string;
          p_before_id?: string;
          p_offset?: number;
          p_category?: PostCategory;
          p_author?: string;
          p_hashtag?: string;
          p_query?: string;
          p_post_id?: string;
        },
        FeedPostRow[]
      >;
      get_comments: Fn<
        { p_post_id: string; p_parent_id?: string; p_after_at?: string; p_after_id?: string; p_limit?: number },
        CommentRow[]
      >;
      get_profile_card: Fn<{ p_username: string }, ProfileCardRow[]>;
      get_follow_list: Fn<
        { p_username: string; p_kind: "followers" | "following"; p_before_at?: string; p_limit?: number },
        (PersonRow & { followed_at: string })[]
      >;
      search_profiles: Fn<{ p_query: string; p_limit?: number }, (PersonRow & { bio: string | null })[]>;
      search_hashtags: Fn<{ p_query: string; p_limit?: number }, { name: string; post_count: number }[]>;
      suggest_profiles: Fn<{ p_limit?: number }, (PersonRow & { bio: string | null; follower_count: number })[]>;
      popular_hashtags: Fn<{ p_days?: number; p_limit?: number }, { name: string; post_count: number }[]>;
      get_notifications: Fn<{ p_before_at?: string; p_limit?: number }, NotificationRow[]>;
      get_my_moderation_actions: Fn<Record<string, never>, MyModerationActionRow[]>;
      get_safety_lists: Fn<Record<string, never>, SafetyListRow[]>;
      moderation_reports: Fn<{ p_status?: ReportStatus; p_limit?: number }, ModerationReportRow[]>;
      moderation_history: Fn<{ p_limit?: number }, ModerationHistoryRow[]>;
      moderation_appeals_queue: Fn<Record<string, never>, AppealQueueRow[]>;
      moderate_content: Fn<
        {
          p_target_type: ReportTarget;
          p_target_id: string;
          p_action: ModerationActionType;
          p_reason?: string;
          p_report_id?: string;
          p_restrict_days?: number;
        },
        string
      >;
      bible_reading_summary: Fn<
        Record<string, never>,
        { book_id: string; opened: number; read: number; completed: number; last_opened_at: string | null }[]
      >;
      bible_saved_counts: Fn<
        Record<string, never>,
        { book_id: string; bookmarks: number; highlights: number; notes: number }[]
      >;
      search_bible_notes: Fn<
        { p_query?: string; p_book?: string; p_limit?: number; p_offset?: number },
        BibleNoteRow[]
      >;
      review_appeal: Fn<{ p_appeal_id: string; p_reverse: boolean; p_note?: string }, undefined>;
    };
    Enums: {
      app_role: AppRole;
      profile_visibility: ProfileVisibility;
      post_category: PostCategory;
      post_type: PostType;
      post_visibility: PostVisibility;
      content_status: ContentStatus;
      report_target: ReportTarget;
      report_reason: ReportReason;
      report_status: ReportStatus;
      moderation_action_type: ModerationActionType;
      appeal_status: AppealStatus;
      bible_testament: BibleTestament;
      bible_highlight_color: BibleHighlightColor;
      bible_progress_status: BibleProgressStatus;
      bible_reading_theme: BibleReadingTheme;
    };
    CompositeTypes: { [_ in never]: never };
  };
};

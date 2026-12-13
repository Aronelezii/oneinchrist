/**
 * Types for the `public` schema, matching supabase/migrations.
 * Once a Supabase project exists, this file can be regenerated with:
 *   npx supabase gen types typescript --project-id <id> > src/lib/supabase/database.types.ts
 */

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type AppRole = "member" | "church_leader" | "ministry" | "moderator" | "admin" | "super_admin";
export type ProfileVisibility = "public" | "members" | "private";

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          username: string | null;
          full_name: string;
          avatar_path: string | null;
          bio: string | null;
          country: string | null;
          city: string | null;
          onboarding_completed_at: string | null;
          terms_accepted_at: string | null;
          privacy_accepted_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: never;
        Update: {
          username?: string | null;
          full_name?: string;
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
          title: string;
          body: string | null;
          link: string | null;
          is_read: boolean;
          read_at: string | null;
          created_at: string;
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
    };
    Enums: {
      app_role: AppRole;
      profile_visibility: ProfileVisibility;
    };
    CompositeTypes: { [_ in never]: never };
  };
};

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type WallpaperStatus = "pending" | "published" | "rejected";
export type ContentStyle = "Minimal" | "Nature" | "AMOLED" | "Dark";
export type ReportStatus = "open" | "reviewing" | "resolved" | "dismissed";

export type Database = {
  public: {
    Tables: {
      admin_audit_logs: {
        Row: {
          id: string;
          actor_id: string;
          action: string;
          entity_type: string;
          entity_id: string | null;
          details: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          actor_id: string;
          action: string;
          entity_type: string;
          entity_id?: string | null;
          details?: Json;
          created_at?: string;
        };
        Update: {
          id?: string;
          actor_id?: string;
          action?: string;
          entity_type?: string;
          entity_id?: string | null;
          details?: Json;
          created_at?: string;
        };
        Relationships: [];
      };
      categories: {
        Row: {
          id: string;
          slug: string;
          name: string;
          description: string;
          sort_order: number;
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          slug: string;
          name: string;
          description?: string;
          sort_order?: number;
          is_active?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          slug?: string;
          name?: string;
          description?: string;
          sort_order?: number;
          is_active?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
      collection_items: {
        Row: {
          id: string;
          collection_id: string;
          wallpaper_id: string | null;
          content_id: string | null;
          added_at: string;
        };
        Insert: {
          id?: string;
          collection_id: string;
          wallpaper_id?: string | null;
          content_id?: string | null;
          added_at?: string;
        };
        Update: {
          id?: string;
          collection_id?: string;
          wallpaper_id?: string | null;
          content_id?: string | null;
          added_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "collection_items_collection_id_fkey";
            columns: ["collection_id"];
            isOneToOne: false;
            referencedRelation: "collections";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "collection_items_wallpaper_id_fkey";
            columns: ["wallpaper_id"];
            isOneToOne: false;
            referencedRelation: "wallpapers";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "collection_items_content_id_fkey";
            columns: ["content_id"];
            isOneToOne: false;
            referencedRelation: "content_items";
            referencedColumns: ["id"];
          },
        ];
      };
      collections: {
        Row: {
          id: string;
          owner_id: string;
          title: string;
          description: string;
          is_public: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          owner_id: string;
          title: string;
          description?: string;
          is_public?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          owner_id?: string;
          title?: string;
          description?: string;
          is_public?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      content_items: {
        Row: {
          id: string;
          creator_id: string;
          category_slug: string;
          title: string;
          description: string;
          style: ContentStyle | null;
          resolution: string | null;
          file_path: string;
          preview_path: string | null;
          file_size: number | null;
          is_free: boolean;
          price_inr: number;
          status: WallpaperStatus;
          deleted_at: string | null;
          deleted_by: string | null;
          reviewed_at: string | null;
          reviewed_by: string | null;
          rejection_reason: string | null;
          downloads_count: number;
          views_count: number;
          likes_count: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          creator_id: string;
          category_slug: string;
          title: string;
          description?: string;
          style?: ContentStyle | null;
          resolution?: string | null;
          file_path: string;
          preview_path?: string | null;
          file_size?: number | null;
          is_free?: boolean;
          price_inr?: number;
          status?: WallpaperStatus;
          deleted_at?: string | null;
          deleted_by?: string | null;
          reviewed_at?: string | null;
          reviewed_by?: string | null;
          rejection_reason?: string | null;
          downloads_count?: number;
          views_count?: number;
          likes_count?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          creator_id?: string;
          category_slug?: string;
          title?: string;
          description?: string;
          style?: ContentStyle | null;
          resolution?: string | null;
          file_path?: string;
          preview_path?: string | null;
          file_size?: number | null;
          is_free?: boolean;
          price_inr?: number;
          status?: WallpaperStatus;
          deleted_at?: string | null;
          deleted_by?: string | null;
          reviewed_at?: string | null;
          reviewed_by?: string | null;
          rejection_reason?: string | null;
          downloads_count?: number;
          views_count?: number;
          likes_count?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "content_items_category_slug_fkey";
            columns: ["category_slug"];
            isOneToOne: false;
            referencedRelation: "categories";
            referencedColumns: ["slug"];
          },
        ];
      };
      content_tags: {
        Row: {
          id: string;
          wallpaper_id: string | null;
          content_id: string | null;
          tag_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          wallpaper_id?: string | null;
          content_id?: string | null;
          tag_id: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          wallpaper_id?: string | null;
          content_id?: string | null;
          tag_id?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "content_tags_tag_id_fkey";
            columns: ["tag_id"];
            isOneToOne: false;
            referencedRelation: "tags";
            referencedColumns: ["id"];
          },
        ];
      };
      download_history: {
        Row: {
          id: string;
          user_id: string | null;
          wallpaper_id: string | null;
          content_id: string | null;
          fingerprint_hash: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string | null;
          wallpaper_id?: string | null;
          content_id?: string | null;
          fingerprint_hash?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string | null;
          wallpaper_id?: string | null;
          content_id?: string | null;
          fingerprint_hash?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      favorites: {
        Row: {
          id: string;
          user_id: string;
          wallpaper_id: string | null;
          content_id: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          wallpaper_id?: string | null;
          content_id?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          wallpaper_id?: string | null;
          content_id?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "favorites_wallpaper_id_fkey";
            columns: ["wallpaper_id"];
            isOneToOne: false;
            referencedRelation: "wallpapers";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "favorites_content_id_fkey";
            columns: ["content_id"];
            isOneToOne: false;
            referencedRelation: "content_items";
            referencedColumns: ["id"];
          },
        ];
      };
      notifications: {
        Row: {
          id: string;
          user_id: string;
          type: string;
          title: string;
          body: string;
          href: string | null;
          is_read: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          type: string;
          title: string;
          body?: string;
          href?: string | null;
          is_read?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          type?: string;
          title?: string;
          body?: string;
          href?: string | null;
          is_read?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          id: string;
          username: string | null;
          display_name: string;
          bio: string;
          avatar_path: string | null;
          location: string;
          is_verified_creator: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          username?: string | null;
          display_name?: string;
          bio?: string;
          avatar_path?: string | null;
          location?: string;
          is_verified_creator?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          username?: string | null;
          display_name?: string;
          bio?: string;
          avatar_path?: string | null;
          location?: string;
          is_verified_creator?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      reports: {
        Row: {
          id: string;
          reporter_id: string;
          wallpaper_id: string | null;
          content_id: string | null;
          reason: string;
          details: string;
          status: ReportStatus;
          reviewed_by: string | null;
          reviewed_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          reporter_id: string;
          wallpaper_id?: string | null;
          content_id?: string | null;
          reason: string;
          details?: string;
          status?: ReportStatus;
          reviewed_by?: string | null;
          reviewed_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          reporter_id?: string;
          wallpaper_id?: string | null;
          content_id?: string | null;
          reason?: string;
          details?: string;
          status?: ReportStatus;
          reviewed_by?: string | null;
          reviewed_at?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      tags: {
        Row: {
          id: string;
          slug: string;
          name: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          slug: string;
          name: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          slug?: string;
          name?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      view_events: {
        Row: {
          id: string;
          user_id: string | null;
          wallpaper_id: string | null;
          content_id: string | null;
          fingerprint_hash: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string | null;
          wallpaper_id?: string | null;
          content_id?: string | null;
          fingerprint_hash?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string | null;
          wallpaper_id?: string | null;
          content_id?: string | null;
          fingerprint_hash?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      wallpapers: {
        Row: {
          id: string;
          creator_id: string;
          title: string;
          description: string;
          image_path: string;
          status: WallpaperStatus;
          created_at: string;
          deleted_at: string | null;
          deleted_by: string | null;
          deletion_reason: string | null;
          reviewed_at: string | null;
          reviewed_by: string | null;
          rejection_reason: string | null;
          category_slug: string;
          style: ContentStyle | null;
          resolution: string | null;
          file_size: number | null;
          mime_type: string | null;
          is_free: boolean;
          price_inr: number;
          downloads_count: number;
          views_count: number;
          likes_count: number;
        };
        Insert: {
          id?: string;
          creator_id: string;
          title: string;
          description?: string;
          image_path: string;
          status?: WallpaperStatus;
          created_at?: string;
          deleted_at?: string | null;
          deleted_by?: string | null;
          deletion_reason?: string | null;
          reviewed_at?: string | null;
          reviewed_by?: string | null;
          rejection_reason?: string | null;
          category_slug?: string;
          style?: ContentStyle | null;
          resolution?: string | null;
          file_size?: number | null;
          mime_type?: string | null;
          is_free?: boolean;
          price_inr?: number;
          downloads_count?: number;
          views_count?: number;
          likes_count?: number;
        };
        Update: {
          id?: string;
          creator_id?: string;
          title?: string;
          description?: string;
          image_path?: string;
          status?: WallpaperStatus;
          created_at?: string;
          deleted_at?: string | null;
          deleted_by?: string | null;
          deletion_reason?: string | null;
          reviewed_at?: string | null;
          reviewed_by?: string | null;
          rejection_reason?: string | null;
          category_slug?: string;
          style?: ContentStyle | null;
          resolution?: string | null;
          file_size?: number | null;
          mime_type?: string | null;
          is_free?: boolean;
          price_inr?: number;
          downloads_count?: number;
          views_count?: number;
          likes_count?: number;
        };
        Relationships: [
          {
            foreignKeyName: "wallpapers_category_slug_fkey";
            columns: ["category_slug"];
            isOneToOne: false;
            referencedRelation: "categories";
            referencedColumns: ["slug"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      admin_moderate_wallpaper: {
        Args: {
          p_wallpaper_id: string;
          p_action: string;
        };
        Returns: Json;
      };
      record_wallpaper_download: {
        Args: {
          p_wallpaper_id: string;
          p_fingerprint?: string | null;
        };
        Returns: number;
      };
      record_wallpaper_view: {
        Args: {
          p_wallpaper_id: string;
          p_fingerprint?: string | null;
        };
        Returns: number;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

export type Tables<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Row"];

export type TablesInsert<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Insert"];

export type TablesUpdate<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Update"];

// Shared domain types used across Admin, Web, and Mobile apps.
// Do NOT import anything from application-specific code here.

export type ContentCategory =
  | "Wallpapers"
  | "Icon Packs"
  | "Themes"
  | "Widgets"
  | "Setups";

export type ContentStyle = "Minimal" | "Nature" | "AMOLED" | "Dark";
export type ModerationStatus = "pending" | "published" | "rejected";
export type ReportStatus = "open" | "reviewing" | "resolved" | "dismissed";

export type CustomizationItem = {
  id: string;
  title: string;
  creator: string;
  category: ContentCategory;
  style: ContentStyle;
  price: number;
  image: string;
  tags: string[];
  description: string;
};

export type UserProfile = {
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

export type WallpaperRecord = {
  id: string;
  creator_id: string;
  title: string;
  description: string;
  image_path: string;
  status: ModerationStatus;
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
  created_at: string;
  deleted_at: string | null;
};

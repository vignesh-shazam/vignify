// Shared constants used across applications.

export const CONTENT_CATEGORIES = [
  "Wallpapers",
  "Icon Packs",
  "Themes",
  "Widgets",
  "Setups",
] as const;

export const CONTENT_STYLES = [
  "Minimal",
  "Nature",
  "AMOLED",
  "Dark",
] as const;

export const APP_NAME = "Vignify" as const;
export const APP_ID = "com.vignify.app" as const;

export const WALLPAPER_TITLE_MAX_LENGTH = 100;
export const WALLPAPER_DESCRIPTION_MAX_LENGTH = 1000;
export const WALLPAPER_TEXT_PATTERN = /^[A-Za-z0-9\s\p{P}\p{S}]*$/u;

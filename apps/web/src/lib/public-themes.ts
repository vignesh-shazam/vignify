import {
  getPublishedCategoryContent,
  type PublicCategoryContentItem,
} from "@/lib/public-content";

export type PublicThemeItem = PublicCategoryContentItem;

export async function getPublishedThemes(limit = 24): Promise<PublicThemeItem[]> {
  return getPublishedCategoryContent("themes", limit);
}

export async function getPublishedIconPacks(
  limit = 24,
): Promise<PublicCategoryContentItem[]> {
  return getPublishedCategoryContent("icon-packs", limit);
}

export async function getPublishedRingtones(
  limit = 24,
): Promise<PublicCategoryContentItem[]> {
  return getPublishedCategoryContent("ringtones", limit);
}

export async function getPublishedWidgets(
  limit = 24,
): Promise<PublicCategoryContentItem[]> {
  return getPublishedCategoryContent("widgets", limit);
}

export async function getPublishedLiveWallpapers(
  limit = 24,
): Promise<PublicCategoryContentItem[]> {
  return getPublishedCategoryContent("live-wallpapers", limit);
}

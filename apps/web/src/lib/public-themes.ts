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

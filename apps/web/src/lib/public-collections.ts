import { createClient } from "@vignify/supabase/server";
import type {
  CollectionAssetKind,
  CollectionOwnedItem,
} from "@/lib/collections-catalog";

function mapContentCategoryToKind(categorySlug: string | null): CollectionAssetKind {
  if (categorySlug === "themes") return "Theme";
  if (categorySlug === "icon-packs") return "Icons";
  if (categorySlug === "ringtones") return "Ringtone";
  return "Wallpaper";
}

export async function getUserOwnedCollectionItems(): Promise<
  CollectionOwnedItem[]
> {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ||
    !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim()
  ) {
    return [];
  }

  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return [];
    }

    const [uploadedWallpapersRes, uploadedContentRes, favWallpapersRes] =
      await Promise.all([
        supabase
          .from("wallpapers")
          .select("id,title,likes_count,downloads_count,style")
          .eq("creator_id", user.id)
          .is("deleted_at", null)
          .order("created_at", { ascending: false })
          .limit(24),
        supabase
          .from("content_items")
          .select("id,title,category_slug,likes_count,downloads_count")
          .eq("creator_id", user.id)
          .is("deleted_at", null)
          .order("created_at", { ascending: false })
          .limit(24),
        supabase
          .from("favorites")
          .select(
            "wallpaper_id,wallpapers(id,title,likes_count,downloads_count,is_free,price_inr)",
          )
          .eq("user_id", user.id)
          .not("wallpaper_id", "is", null)
          .order("created_at", { ascending: false })
          .limit(24),
      ]);

    const items: CollectionOwnedItem[] = [];
    const seenIds = new Set<string>();

    if (!uploadedWallpapersRes.error && uploadedWallpapersRes.data) {
      for (const wp of uploadedWallpapersRes.data) {
        if (seenIds.has(wp.id)) continue;
        seenIds.add(wp.id);
        items.push({
          id: wp.id,
          isLiveDb: true,
          kind: "Wallpaper",
          ownership: "uploaded",
          title: wp.title,
          subtitle: wp.style ? `${wp.style} · Uploaded Wallpaper` : "Uploaded Wallpaper",
          likesCount: wp.likes_count ?? 0,
          downloadsCount: wp.downloads_count ?? 0,
          imageSrc: `/api/wallpapers/${wp.id}/image`,
        });
      }
    }

    if (!uploadedContentRes.error && uploadedContentRes.data) {
      for (const item of uploadedContentRes.data) {
        if (seenIds.has(item.id)) continue;
        seenIds.add(item.id);
        const kind = mapContentCategoryToKind(item.category_slug);
        items.push({
          id: item.id,
          isLiveDb: true,
          kind,
          ownership: "uploaded",
          title: item.title,
          subtitle: `Uploaded ${kind}`,
          likesCount: item.likes_count ?? 0,
          downloadsCount: item.downloads_count ?? 0,
          imageSrc:
            kind === "Theme"
              ? "/images/landing/hyperos-theme.jpg"
              : kind === "Icons"
                ? "/images/themes/glass-cubes.jpg"
                : "/images/landing/neon-city.jpg",
          iconPreset: kind === "Icons" ? "purple-glass" : undefined,
          ringtoneDuration: kind === "Ringtone" ? "0:35" : undefined,
          ringtoneTone: kind === "Ringtone" ? "synth" : undefined,
          ringtoneColor: kind === "Ringtone" ? "magenta" : undefined,
        });
      }
    }

    if (!favWallpapersRes.error && favWallpapersRes.data) {
      for (const row of favWallpapersRes.data) {
        if (!row.wallpaper_id || seenIds.has(row.wallpaper_id)) continue;
        const wp = Array.isArray(row.wallpapers)
          ? row.wallpapers[0]
          : row.wallpapers;
        if (!wp) continue;
        seenIds.add(row.wallpaper_id);
        items.push({
          id: wp.id,
          isLiveDb: true,
          kind: "Wallpaper",
          ownership: "purchased",
          title: wp.title,
          subtitle: wp.is_free ? "Saved Free Wallpaper" : "Purchased Wallpaper",
          likesCount: wp.likes_count ?? 0,
          downloadsCount: wp.downloads_count ?? 0,
          imageSrc: `/api/wallpapers/${wp.id}/image`,
          priceInr: wp.price_inr ?? 0,
        });
      }
    }

    return items;
  } catch {
    return [];
  }
}

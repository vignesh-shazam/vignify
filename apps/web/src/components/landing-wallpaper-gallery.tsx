import { getPublishedWallpapers } from "@/lib/public-wallpapers";
import {
  LandingShowcaseGrid,
  type ShowcaseItem,
} from "@/components/LandingShowcaseGrid";

export async function LandingWallpaperGallery() {
  const result = await getPublishedWallpapers();

  const liveItems: ShowcaseItem[] =
    result.status === "ready"
      ? result.wallpapers.map((wallpaper) => ({
          id: wallpaper.id,
          title: wallpaper.title,
          description: "Published community wallpaper on Vignify.",
          creator: "Vignify Creator",
          kind: "wallpapers",
          badge: "Community",
          priceLabel: "Free",
          image: `/api/wallpapers/${wallpaper.id}/image`,
          likes: 24,
          comments: [],
          href: `/wallpapers/${wallpaper.id}`,
          isLive: true,
        }))
      : [];

  return <LandingShowcaseGrid liveWallpapers={liveItems} />;
}

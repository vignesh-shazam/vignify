import type { Metadata } from "next";
import { getPublishedWallpapers } from "@/lib/public-wallpapers";
import { getOptionalExploreViewer } from "@/lib/explore-viewer";
import { ExploreSidebar } from "../explore/explore-client";
import { WallpapersCatalogClient } from "../explore/[category]/wallpapers-client";
import "../explore/explore.css";

export const metadata: Metadata = {
  title: "Wallpapers | Vignify",
  description:
    "Discover stunning wallpapers in 4K, HD and more for your Android device.",
};

export default async function WallpapersPage() {
  const [viewer, wallpapersResult] = await Promise.all([
    getOptionalExploreViewer(),
    getPublishedWallpapers(undefined, { page: 1, limit: 12, sort: "trending" }),
  ]);

  const initialLiveWallpapers =
    wallpapersResult.status === "ready" ? wallpapersResult.wallpapers : [];
  const initialLiveHasMore =
    wallpapersResult.status === "ready" ? wallpapersResult.hasMore : false;

  return (
    <div className="v-exp-root flex min-h-screen">
      <ExploreSidebar activeNav="Wallpapers" />
      <WallpapersCatalogClient
        viewer={viewer}
        initialLiveWallpapers={initialLiveWallpapers}
        initialLiveHasMore={initialLiveHasMore}
        pageTitle="Wallpapers"
        pageDescription="Discover stunning wallpapers in 4K, HD and more for your Android device."
        activeNav="Wallpapers"
      />
    </div>
  );
}

import type { Metadata } from "next";
import { getPublishedLiveWallpapers } from "@/lib/public-themes";
import { getOptionalExploreViewer } from "@/lib/explore-viewer";
import { ExploreSidebar } from "../explore/explore-client";
import { LiveWallpapersCatalogClient } from "../explore/[category]/live-wallpapers-client";
import "../explore/explore.css";

export const metadata: Metadata = {
  title: "Live Wallpapers | Vignify",
  description:
    "Bring your screen to life with stunning animated live wallpapers.",
};

export default async function LiveWallpapersPage() {
  const [viewer, liveWallpapers] = await Promise.all([
    getOptionalExploreViewer(),
    getPublishedLiveWallpapers(24),
  ]);

  return (
    <div className="v-exp-root flex min-h-screen">
      <ExploreSidebar activeNav="Live Wallpapers" />
      <LiveWallpapersCatalogClient
        viewer={viewer}
        initialLiveWallpapers={liveWallpapers}
        pageTitle="Live Wallpapers"
        pageDescription="Bring your screen to life with stunning animated live wallpapers."
        activeNav="Live Wallpapers"
      />
    </div>
  );
}

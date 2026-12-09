import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@vignify/supabase/server";
import { getPublishedWallpapers } from "@/lib/public-wallpapers";
import {
  ExploreDashboard,
  ExploreSidebar,
  type ExploreViewer,
  type ExploreWallpaperSummary,
} from "./explore-client";
import "./explore.css";

export const metadata: Metadata = {
  title: "Explore | Vignify",
  description:
    "Explore published wallpapers, themes, icon packs, ringtones, widgets, and Android customizations on Vignify.",
};

function readViewerMetadata(user: {
  email?: string;
  user_metadata?: Record<string, unknown>;
} | null): ExploreViewer {
  if (!user) {
    return { name: "Vignify member", email: "", avatarUrl: null };
  }
  const email = user.email ?? "";
  const name =
    (typeof user.user_metadata?.full_name === "string" &&
      user.user_metadata.full_name) ||
    (typeof user.user_metadata?.name === "string" && user.user_metadata.name) ||
    email.split("@")[0] ||
    "Vignify member";
  const avatarUrl =
    (typeof user.user_metadata?.avatar_url === "string" &&
      user.user_metadata.avatar_url) ||
    (typeof user.user_metadata?.picture === "string" &&
      user.user_metadata.picture) ||
    null;
  return { name, email, avatarUrl };
}

export default async function ExplorePage() {
  const wallpapersPromise = getPublishedWallpapers("", {
    limit: 8,
    page: 1,
    sort: "trending",
  });

  let viewer: ExploreViewer = {
    name: "Vignify member",
    email: "",
    avatarUrl: null,
  };

  if (
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() &&
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim()
  ) {
    const supabase = await createClient();
    const [
      {
        data: { user },
        error,
      },
      result,
    ] = await Promise.all([supabase.auth.getUser(), wallpapersPromise]);
    if (error || !user) {
      redirect("/?auth=login");
    }
    viewer = readViewerMetadata(user);
    const liveWallpapers: ExploreWallpaperSummary[] =
      result.status === "ready"
        ? result.wallpapers.slice(0, 4).map((w) => ({
            id: w.id,
            title: w.title,
            style: w.style,
            downloadsCount: w.downloads_count,
          }))
        : [];
    return renderExploreShell(viewer, liveWallpapers);
  }

  const result = await wallpapersPromise;
  const liveWallpapers: ExploreWallpaperSummary[] =
    result.status === "ready"
      ? result.wallpapers.slice(0, 4).map((w) => ({
          id: w.id,
          title: w.title,
          style: w.style,
          downloadsCount: w.downloads_count,
        }))
      : [];

  return renderExploreShell(viewer, liveWallpapers);
}

function renderExploreShell(
  viewer: ExploreViewer,
  trendingWallpapers: ExploreWallpaperSummary[],
) {
  return (
    <div className="v-exp-root flex min-h-screen">
      <div className="v-exp-stars" aria-hidden="true" />
      <ExploreSidebar />
      <ExploreDashboard
        viewer={viewer}
        trendingWallpapers={trendingWallpapers}
      />
    </div>
  );
}

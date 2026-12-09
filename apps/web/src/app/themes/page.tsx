import type { Metadata } from "next";
import { getPublishedThemes } from "@/lib/public-themes";
import { getOptionalExploreViewer } from "@/lib/explore-viewer";
import { ExploreSidebar } from "../explore/explore-client";
import { ThemesCatalogClient } from "../explore/[category]/themes-client";
import "../explore/explore.css";

export const metadata: Metadata = {
  title: "Themes | Vignify",
  description:
    "Give your Android a brand new look with beautiful, custom themes.",
};

export default async function ThemesPage() {
  const [viewer, liveThemes] = await Promise.all([
    getOptionalExploreViewer(),
    getPublishedThemes(24),
  ]);

  return (
    <div className="v-exp-root flex min-h-screen">
      <ExploreSidebar activeNav="Themes" />
      <ThemesCatalogClient
        viewer={viewer}
        initialLiveThemes={liveThemes}
        pageTitle="Themes"
        pageDescription="Give your Android a brand new look with beautiful, custom themes."
        activeNav="Themes"
      />
    </div>
  );
}

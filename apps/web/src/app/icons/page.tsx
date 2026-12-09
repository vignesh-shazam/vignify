import type { Metadata } from "next";
import { getPublishedIconPacks } from "@/lib/public-themes";
import { getOptionalExploreViewer } from "@/lib/explore-viewer";
import { ExploreSidebar } from "../explore/explore-client";
import { IconsCatalogClient } from "../explore/[category]/icons-client";
import "../explore/explore.css";

export const metadata: Metadata = {
  title: "Icons | Vignify",
  description:
    "Customize your device with stunning icon packs for any style.",
};

export default async function IconsPage() {
  const [viewer, liveIcons] = await Promise.all([
    getOptionalExploreViewer(),
    getPublishedIconPacks(24),
  ]);

  return (
    <div className="v-exp-root flex min-h-screen">
      <ExploreSidebar activeNav="Icons" />
      <IconsCatalogClient
        viewer={viewer}
        initialLiveIcons={liveIcons}
        pageTitle="Icons"
        pageDescription="Customize your device with stunning icon packs for any style."
        activeNav="Icons"
      />
    </div>
  );
}

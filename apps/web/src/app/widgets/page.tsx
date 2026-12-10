import type { Metadata } from "next";
import { getPublishedWidgets } from "@/lib/public-themes";
import { getOptionalExploreViewer } from "@/lib/explore-viewer";
import { ExploreSidebar } from "../explore/explore-client";
import { WidgetsCatalogClient } from "../explore/[category]/widgets-client";
import "../explore/explore.css";

export const metadata: Metadata = {
  title: "Widgets | Vignify",
  description:
    "Add beautiful and useful widgets to your Android home screen.",
};

export default async function WidgetsPage() {
  const [viewer, liveWidgets] = await Promise.all([
    getOptionalExploreViewer(),
    getPublishedWidgets(24),
  ]);

  return (
    <div className="v-exp-root flex min-h-screen">
      <ExploreSidebar activeNav="Widgets" />
      <WidgetsCatalogClient
        viewer={viewer}
        initialLiveWidgets={liveWidgets}
        pageTitle="Widgets"
        pageDescription="Add beautiful and useful widgets to your home screen."
        activeNav="Widgets"
      />
    </div>
  );
}

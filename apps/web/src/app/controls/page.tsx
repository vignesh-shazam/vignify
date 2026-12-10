import type { Metadata } from "next";
import { getOptionalExploreViewer } from "@/lib/explore-viewer";
import { ExploreSidebar } from "../explore/explore-client";
import { ControlsCatalogClient } from "../explore/[category]/controls-client";
import "../explore/explore.css";

export const metadata: Metadata = {
  title: "Controls | Vignify",
  description:
    "Enhance your Android device with beautiful, functional control panel styles — neon, glass, minimal, and more.",
};

export default async function ControlsPage() {
  const viewer = await getOptionalExploreViewer();

  return (
    <div className="v-exp-root flex min-h-screen">
      <ExploreSidebar activeNav="Controls" />
      <ControlsCatalogClient
        viewer={viewer}
        pageTitle="Controls"
        pageDescription="Enhance your device with beautiful and functional control styles."
        activeNav="Controls"
      />
    </div>
  );
}

import type { Metadata } from "next";
import { getPublishedRingtones } from "@/lib/public-themes";
import { getOptionalExploreViewer } from "@/lib/explore-viewer";
import { ExploreSidebar } from "../explore/explore-client";
import { RingtonesCatalogClient } from "../explore/[category]/ringtones-client";
import "../explore/explore.css";

export const metadata: Metadata = {
  title: "Ringtones | Vignify",
  description:
    "Discover and download high-quality ringtones for your Android device.",
};

export default async function RingtonesPage() {
  const [viewer, liveRingtones] = await Promise.all([
    getOptionalExploreViewer(),
    getPublishedRingtones(24),
  ]);

  return (
    <div className="v-exp-root flex min-h-screen">
      <ExploreSidebar activeNav="Ringtones" />
      <RingtonesCatalogClient
        viewer={viewer}
        initialLiveRingtones={liveRingtones}
        pageTitle="Ringtones"
        pageDescription="Discover and download high-quality ringtones for your Android device."
        activeNav="Ringtones"
      />
    </div>
  );
}

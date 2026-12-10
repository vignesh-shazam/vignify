import type { Metadata } from "next";
import { getOptionalExploreViewer } from "@/lib/explore-viewer";
import { getUserOwnedCollectionItems } from "@/lib/public-collections";
import { ExploreSidebar } from "../explore/explore-client";
import { MyCollectionsClient } from "./collections-client";
import "../explore/explore.css";

export const metadata: Metadata = {
  title: "My Collections | Vignify",
  description:
    "Manage all your uploaded and purchased wallpapers, themes, icon packs, and ringtones in one place.",
};

export default async function CollectionsPage() {
  const [viewer, liveOwnedItems] = await Promise.all([
    getOptionalExploreViewer(),
    getUserOwnedCollectionItems(),
  ]);

  return (
    <div className="v-exp-root flex min-h-screen">
      <ExploreSidebar activeNav="My Collections" />
      <MyCollectionsClient viewer={viewer} initialLiveItems={liveOwnedItems} />
    </div>
  );
}

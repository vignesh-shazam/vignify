import { useState } from "react";
import { ArrowLeft, FolderHeart, Search, Sparkles } from "lucide-react";
import { MobileStatusView } from "../../shared/ui/MobileStatusView";

type SystemEmptyStatesScreenProps = {
  onBack: () => void;
  onBrowseExplore: () => void;
  onOpenDownloadsManager: () => void;
  onOpenOfflineContent: () => void;
  onOpenCollections: () => void;
};

type EmptyScenarioId =
  | "search_empty"
  | "downloads_empty"
  | "collections_empty"
  | "offline_cleared"
  | "moderation_filtered";

export function SystemEmptyStatesScreen({
  onBack,
  onBrowseExplore,
  onOpenDownloadsManager,
  onOpenOfflineContent,
  onOpenCollections,
}: SystemEmptyStatesScreenProps) {
  const [scenario, setScenario] = useState<EmptyScenarioId>("search_empty");

  const configMap: Record<
    EmptyScenarioId,
    {
      tabLabel: string;
      title: string;
      description: string;
      primaryLabel: string;
      onPrimary: () => void;
      secondaryLabel: string;
      onSecondary: () => void;
      iconKind: "search" | "collections" | "spark";
    }
  > = {
    search_empty: {
      tabLabel: "Search No Match",
      title: "No Matching Wallpapers or Packs",
      description:
        "Try broader keywords or explore Trending collections across Wallpapers, Themes, Icons, and Live Loops.",
      primaryLabel: "Browse Explore Feed",
      onPrimary: onBrowseExplore,
      secondaryLabel: "Open Offline Content",
      onSecondary: onOpenOfflineContent,
      iconKind: "search",
    },
    downloads_empty: {
      tabLabel: "Empty Downloads",
      title: "No Active or Saved Downloads",
      description:
        "Your Pictures/Vignify and Music/Vignify folders do not have queued or completed exports yet.",
      primaryLabel: "Open Downloads Manager",
      onPrimary: onOpenDownloadsManager,
      secondaryLabel: "Discover 4K Wallpapers",
      onSecondary: onBrowseExplore,
      iconKind: "spark",
    },
    collections_empty: {
      tabLabel: "Empty Library",
      title: "No Saved Folders Yet",
      description:
        "Tap Save on any wallpaper, theme, or icon pack to build custom home-screen mood boards.",
      primaryLabel: "Go to My Collections",
      onPrimary: onOpenCollections,
      secondaryLabel: "Browse Catalog",
      onSecondary: onBrowseExplore,
      iconKind: "collections",
    },
    offline_cleared: {
      tabLabel: "Cache Cleared",
      title: "Offline Cache Is Empty",
      description:
        "Pre-cache starter items anytime so wallpapers remain previewable even without mobile data.",
      primaryLabel: "Manage Offline Content",
      onPrimary: onOpenOfflineContent,
      secondaryLabel: "Back to Explore",
      onSecondary: onBrowseExplore,
      iconKind: "spark",
    },
    moderation_filtered: {
      tabLabel: "Hidden Content",
      title: "All Matching Items Filtered",
      description:
        "Items you reported or muted are excluded safely from feeds. Reset your category or browse other styles.",
      primaryLabel: "Browse Explore Categories",
      onPrimary: onBrowseExplore,
      secondaryLabel: "Back to Previous",
      onSecondary: onBack,
      iconKind: "spark",
    },
  };

  const active = configMap[scenario];

  const iconNode =
    active.iconKind === "search" ? (
      <Search size={26} />
    ) : active.iconKind === "collections" ? (
      <FolderHeart size={26} />
    ) : (
      <Sparkles size={26} />
    );

  return (
    <section className="mobile-content" aria-label="Empty States">
      <div className="flex flex-col gap-4 pb-6">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onBack}
            aria-label="Go back"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-surface)",
            }}
          >
            <ArrowLeft size={19} />
          </button>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight">
              Empty States
            </h1>
            <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
              Recoverable no-data scenarios &amp; quick recovery actions
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(configMap) as EmptyScenarioId[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setScenario(key)}
              className={`mobile-pill ${
                scenario === key ? "mobile-pill-active" : ""
              }`}
            >
              {configMap[key].tabLabel}
            </button>
          ))}
        </div>

        <div
          className="mobile-card p-2"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          <MobileStatusView
            kind="empty"
            customIcon={iconNode}
            title={active.title}
            description={active.description}
            primaryActionLabel={active.primaryLabel}
            onPrimaryAction={active.onPrimary}
            secondaryActionLabel={active.secondaryLabel}
            onSecondaryAction={active.onSecondary}
          />
        </div>
      </div>
    </section>
  );
}

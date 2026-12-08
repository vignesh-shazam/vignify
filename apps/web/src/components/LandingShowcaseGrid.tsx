"use client";

import { useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Check,
  Download,
  Flame,
  Heart,
  Image as ImageIcon,
  Layers3,
  MessageCircle,
  Monitor,
  Music2,
  Palette,
  Pause,
  Play,
  Send,
  SlidersHorizontal,
  X,
} from "lucide-react";

export type ShowcaseKind =
  | "wallpapers"
  | "mobile-themes"
  | "windows-themes"
  | "icon-packs"
  | "ringtones"
  | "widgets";

export type ShowcaseItem = {
  id: string;
  title: string;
  description: string;
  creator: string;
  kind: ShowcaseKind;
  badge: string;
  priceLabel: "Free" | "₹96";
  fileExt?: string;
  image: string;
  likes: number;
  comments: { id: string; author: string; text: string; time: string }[];
  href: string;
  isLive?: boolean;
};

const SCREEN_SIZES = [
  { id: "desktop-fhd", label: "Desktop", dims: "1920 × 1080 px" },
  { id: "mobile-2340", label: "Mobile", dims: "1080 × 2340 px" },
  { id: "mobile-2400", label: "Mobile", dims: "1080 × 2400 px" },
] as const;

const WALLPAPER_PHOTOS = [
  "https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=700&q=85",
  "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=700&q=85",
  "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=700&q=85",
  "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=700&q=85",
  "https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=700&q=85",
  "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=700&q=85",
  "https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=700&q=85",
  "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=700&q=85",
  "https://images.unsplash.com/photo-1557683316-973673baf926?auto=format&fit=crop&w=700&q=85",
  "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=700&q=85",
];

const CREATORS = [
  "Vignesh Studio",
  "NovaVisuals",
  "AetherDesign",
  "PixelForge",
  "PulseAudio",
  "WidgetLab",
  "KiraArts",
  "StudioZero",
];

const MOBILE_THEME_FORMATS = [
  { badge: "HyperOS • .mtz", ext: "mtz" },
  { badge: "One UI • .apk", ext: "apk" },
  { badge: "OriginOS • .itz", ext: "itz" },
  { badge: "MagicOS • .hwt", ext: "hwt" },
  { badge: "ColorOS • .theme", ext: "theme" },
  { badge: "iOS • .mobileconfig", ext: "mobileconfig" },
] as const;

function buildMobileThemes(titles: string[]): ShowcaseItem[] {
  return titles.map((title, idx) => {
    const fmt = MOBILE_THEME_FORMATS[idx % MOBILE_THEME_FORMATS.length];
    return {
      id: `mobile-themes-${idx + 1}`,
      title,
      description: `${title} custom theme package for ${fmt.badge.split(" • ")[0]} devices.`,
      creator: CREATORS[idx % CREATORS.length],
      kind: "mobile-themes",
      badge: fmt.badge,
      priceLabel: idx % 4 === 1 ? "₹96" : "Free",
      fileExt: fmt.ext,
      image: "/images/landing/category-themes.png",
      likes: 120 + ((idx * 37) % 320),
      comments: [
        {
          id: `mobile-themes-c-${idx}`,
          author: `@user${idx + 10}`,
          text: `Works great on ${fmt.badge.split(" • ")[0]}!`,
          time: `${(idx % 9) + 1}h ago`,
        },
      ],
      href: "/explore/themes",
    };
  });
}
function buildCategoryItems(
  kind: ShowcaseKind,
  titles: string[],
  badge: string,
  href: string,
  fallbackImage: string,
  usePhotos = false,
): ShowcaseItem[] {
  return titles.map((title, idx) => ({
    id: `${kind}-${idx + 1}`,
    title,
    description: `${title} crafted by ${CREATORS[idx % CREATORS.length]} for ${badge} setups.`,
    creator: CREATORS[idx % CREATORS.length],
    kind,
    badge,
    priceLabel: idx % 4 === 2 ? "₹96" : "Free",
    image: usePhotos
      ? WALLPAPER_PHOTOS[idx % WALLPAPER_PHOTOS.length]
      : fallbackImage,
    likes: 120 + ((idx * 37) % 320),
    comments: [
      {
        id: `${kind}-c-${idx}`,
        author: `@user${idx + 10}`,
        text: "Looks super clean!",
        time: `${(idx % 9) + 1}h ago`,
      },
    ],
    href,
  }));
}

const CURATED_SHOWCASE: ShowcaseItem[] = [
  ...buildCategoryItems(
    "wallpapers",
    [
      "Neon Nebula Horizon",
      "Cyber Aurora Peaks",
      "Midnight Obsidian",
      "Violet Vaporwave",
      "Arctic Starlight",
      "Deep Ocean Pulse",
      "Cosmic Dust 4K",
      "Emerald Mist Valley",
      "Solaris Minimal",
      "Prism Glass Flow",
      "Tokyo Rain Reflections",
      "AMOLED Void",
      "Synthwave Grid",
      "Crimson Dusk",
      "Bioluminescent Bay",
      "Nebula Core",
      "Silent Summit",
      "Electric Horizon",
      "Velvet Nightfall",
      "Quantum Waves",
    ],
    "4K",
    "/explore/wallpapers",
    "/images/landing/category-wallpapers.png",
    true,
  ),
  ...buildMobileThemes([
    "Vignify Glass OS",
    "HyperViolet UI",
    "AMOLED Neon Dark",
    "Cyan Frost Pro",
    "Minimalist One",
    "Aurora Lockscreen",
    "Retro Synth Mobile",
    "Obsidian Sleek",
    "Pastel Mist Theme",
    "CyberHUD Mobile",
    "Liquid Glass 2.0",
    "Midnight Velvet",
    "Pixel Pure Dark",
    "Nova Launcher Pack",
    "Neon Edge UI",
    "Starlight Dock",
    "Prism Material",
    "Dark Matter OS",
    "Electric Mint",
    "Vignify Signature",
  ]),
  ...buildCategoryItems(
    "windows-themes",
    [
      "Win11 Glassmorphism",
      "Fluent Dark Nebula",
      "Acrylic Cyan Pro",
      "Windows 11 Midnight",
      "Vignify Desktop OS",
      "Taskbar Neon Dock",
      "UltraWide Cyber Win",
      "Minimalist Fluent",
      "Obsidian Explorer",
      "Aurora Win11 Pack",
      "Frosted Glass Win",
      "Synthwave Desktop",
      "Developer Dark Pro",
      "Crystal Mica Theme",
      "Neon Terminal Skin",
      "Clean Slate Win11",
      "Deep Space Desktop",
      "Electric Violet Win",
      "Mac-Style Glass Win",
      "Vignify Win11 Suite",
    ],
    "Windows 11",
    "/explore/themes",
    "/images/landing/category-themes.png",
  ),
  ...buildCategoryItems(
    "icon-packs",
    [
      "Prism Neon Icons",
      "Frosted Glass Icons",
      "AMOLED Line Pro",
      "Cyan Glow Pack",
      "Minimal Monochrome",
      "3D Clay Vignify",
      "Gradient Squircle",
      "CyberGlyphs 1500",
      "Velvet Dark Icons",
      "Pastel Soft Pack",
      "Pixel Rounded Pro",
      "Neon Outline Set",
      "Aurora Adaptive",
      "Titanium Metal",
      "Vignify Core Icons",
      "Hologram Pack",
      "Flat Crisp UI",
      "Shadow Drop Icons",
      "Electric DuoTone",
      "UltraClean 2000+",
    ],
    "Icon Pack",
    "/explore/icon-packs",
    "/images/landing/category-icons.png",
  ),
  ...buildCategoryItems(
    "ringtones",
    [
      "Midnight Synth Chime",
      "Crystal Drop Alert",
      "Neon Pulse Ring",
      "Ambient Horizon",
      "Cyber Bell",
      "Soft Glass Ping",
      "Aurora Echo",
      "Deep Bass Vibe",
      "Minimal Marimba",
      "Electric Breeze",
      "Starlight Call",
      "Future Pop Tone",
      "Zen Water Chime",
      "Retro Arcade Ping",
      "Velvet Chord",
      "Quantum Notify",
      "Oceanic Calm",
      "Vignify Signature",
      "Lofi Sunset",
      "HyperNova Alert",
    ],
    "Hi-Fi Audio",
    "/explore/ringtones",
    "/images/landing/category-ringtones.png",
  ),
  ...buildCategoryItems(
    "widgets",
    [
      "HyperGlass Controls",
      "Battery & RAM HUD",
      "Neon Music Player",
      "Minimal Clock Pro",
      "Weather Glass Card",
      "Quick Toggles Bar",
      "Calendar & Focus",
      "CPU Monitor Widget",
      "Spotify Glow Pill",
      "Fitness Ring HUD",
      "System Stats Dock",
      "Smart Home Tiles",
      "Analog Neon Clock",
      "Step Counter Glass",
      "Network Speed HUD",
      "Notes & Tasks Mini",
      "Quote of the Day",
      "Sunrise Countdown",
      "Volume Slider Pro",
      "Vignify Control Deck",
    ],
    "Controls",
    "/explore/widgets",
    "/images/landing/category-widgets.png",
  ),
];

const FILTER_TABS: { id: ShowcaseKind; label: string; icon: typeof ImageIcon }[] = [
  { id: "wallpapers", label: "Wallpapers", icon: ImageIcon },
  { id: "mobile-themes", label: "Mobile Themes", icon: Palette },
  { id: "windows-themes", label: "Windows Themes", icon: Monitor },
  { id: "icon-packs", label: "Icon Packs", icon: Layers3 },
  { id: "ringtones", label: "Ringtones", icon: Music2 },
  { id: "widgets", label: "Controls & Widgets", icon: SlidersHorizontal },
];

export function LandingShowcaseGrid({
  liveWallpapers,
}: {
  liveWallpapers: ShowcaseItem[];
}) {
  const [activeFilter, setActiveFilter] = useState<ShowcaseKind>("wallpapers");
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});
  const [likePopId, setLikePopId] = useState<string | null>(null);
  const [detailItem, setDetailItem] = useState<ShowcaseItem | null>(null);
  const [creatorModalName, setCreatorModalName] = useState<string | null>(null);
  const [purchasedIds, setPurchasedIds] = useState<Record<string, boolean>>({});
  const [downloadedNote, setDownloadedNote] = useState<string | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [commentItem, setCommentItem] = useState<ShowcaseItem | null>(null);
  const [commentDraft, setCommentDraft] = useState("");
  const [extraComments, setExtraComments] = useState<
    Record<string, ShowcaseItem["comments"]>
  >({});

  const audioCtxRef = useRef<AudioContext | null>(null);

  const allItems = useMemo(() => {
    return [...liveWallpapers, ...CURATED_SHOWCASE];
  }, [liveWallpapers]);

  // Trending Now displays wallpapers only by default
  const trendingWallpapers = useMemo(() => {
    return allItems
      .filter((item) => item.kind === "wallpapers")
      .sort((a, b) => b.likes - a.likes)
      .slice(0, 12);
  }, [allItems]);

  const filteredItems = useMemo(() => {
    return allItems.filter((item) => item.kind === activeFilter);
  }, [activeFilter, allItems]);

  function toggleLike(id: string) {
    setLikedIds((prev) => ({ ...prev, [id]: !prev[id] }));
    setLikePopId(id);
    window.setTimeout(() => {
      setLikePopId((cur) => (cur === id ? null : cur));
    }, 350);
  }

  function handleDownloadWithSize(item: ShowcaseItem, sizeLabel: string, dims: string) {
    const link = document.createElement("a");
    link.href = item.image;
    const ext = item.fileExt || "png";
    link.download = `${item.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${dims.replace(/\s+/g, "")}.${ext}`;
    document.body.appendChild(link);
    link.click();
    link.remove();

    setDownloadedNote(`Downloading "${item.title}" (${sizeLabel}${dims !== "pack" ? ` • ${dims}` : ""})`);
    window.setTimeout(() => setDownloadedNote(null), 3200);
  }

  function handlePurchase(item: ShowcaseItem) {
    setPurchasedIds((prev) => ({ ...prev, [item.id]: true }));
    setDownloadedNote(`Purchased "${item.title}" for ${item.priceLabel}! Download unlocked.`);
    window.setTimeout(() => setDownloadedNote(null), 3200);
  }

  function toggleRingtonePreview(id: string) {
    if (playingId === id) {
      setPlayingId(null);
      return;
    }
    setPlayingId(id);
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      const ctx = audioCtxRef.current ?? new AudioCtx();
      audioCtxRef.current = ctx;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(523.25, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(783.99, ctx.currentTime + 0.35);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.7);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.72);
    } catch {
      // Ignore if browser blocks audio
    }
    window.setTimeout(() => {
      setPlayingId((cur) => (cur === id ? null : cur));
    }, 1400);
  }

  function submitComment(e: React.FormEvent) {
    e.preventDefault();
    if (!commentItem || !commentDraft.trim()) return;
    const newEntry = {
      id: `local-${Date.now()}`,
      author: "@you",
      text: commentDraft.trim(),
      time: "Just now",
    };
    setExtraComments((prev) => ({
      ...prev,
      [commentItem.id]: [newEntry, ...(prev[commentItem.id] ?? [])],
    }));
    setCommentDraft("");
  }

  function renderTrendingCard(item: ShowcaseItem, keyPrefix = "trending") {
    return (
      <Link
        href={item.href}
        className="vignify-showcase-card is-trending-only"
        key={`${keyPrefix}-${item.id}`}
        aria-label={`Open ${item.title}`}
      >
        <div className="vignify-showcase-media">
          <Image
            src={item.image}
            alt={item.title}
            fill
            unoptimized
            sizes="(max-width: 640px) 32vw, 140px"
            className="vignify-showcase-img"
          />
          <span className="vignify-creator-pill">
            <span className="vignify-creator-dot" aria-hidden="true" />
            {item.creator}
          </span>
        </div>
        <div className="vignify-showcase-body">
          <span className="vignify-showcase-title">{item.title}</span>
        </div>
      </Link>
    );
  }

  function renderCard(item: ShowcaseItem) {
    const isLiked = !!likedIds[item.id];
    const displayLikes = item.likes + (isLiked ? 1 : 0);
    const mergedComments = [...(extraComments[item.id] ?? []), ...item.comments];

    return (
      <article className="vignify-showcase-card" key={item.id}>
        <div
          className="vignify-showcase-media"
          role="button"
          tabIndex={0}
          onClick={() => setDetailItem(item)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setDetailItem(item);
            }
          }}
        >
          <Image
            src={item.image}
            alt={item.title}
            fill
            unoptimized
            sizes="(max-width: 640px) 48vw, (max-width: 1024px) 25vw, 18vw"
            className="vignify-showcase-img"
          />

          {/* Top-left clickable creator badge */}
          <button
            type="button"
            className="vignify-creator-pill"
            onClick={(e) => {
              e.stopPropagation();
              setCreatorModalName(item.creator);
            }}
            aria-label={`View creator ${item.creator}`}
          >
            <span className="vignify-creator-dot" aria-hidden="true" />
            {item.creator}
          </button>

          {/* Top-right Free / ₹96 badge */}
          <span
            className={`vignify-price-pill${item.priceLabel === "Free" ? " is-free" : " is-paid"}`}
          >
            {item.priceLabel}
          </span>

          {item.kind === "ringtones" && (
            <button
              type="button"
              className="vignify-audio-preview-btn"
              onClick={(e) => {
                e.stopPropagation();
                toggleRingtonePreview(item.id);
              }}
              aria-label={playingId === item.id ? "Pause preview" : "Play preview"}
            >
              {playingId === item.id ? <Pause size={13} /> : <Play size={13} />}
              <span>{playingId === item.id ? "Playing" : "Preview"}</span>
            </button>
          )}
        </div>

        <div className="vignify-showcase-body">
          <button
            type="button"
            className="vignify-showcase-title-btn"
            onClick={() => setDetailItem(item)}
          >
            {item.title}
          </button>

          <div className="vignify-showcase-actions">
            <button
              type="button"
              className={`vignify-action-btn${isLiked ? " is-liked" : ""}${likePopId === item.id ? " is-popping" : ""}`}
              onClick={() => toggleLike(item.id)}
              aria-label={`Like ${item.title}`}
            >
              <Heart size={13} fill={isLiked ? "currentColor" : "none"} />
              <span>{displayLikes}</span>
            </button>

            <button
              type="button"
              className="vignify-action-btn"
              onClick={() => setCommentItem(item)}
              aria-label={`Comments for ${item.title}`}
            >
              <MessageCircle size={13} />
              <span>{mergedComments.length}</span>
            </button>
          </div>
        </div>
      </article>
    );
  }

  return (
    <div className="vignify-showcase-root">
      {downloadedNote && (
        <div className="vignify-download-toast" role="status">
          <Check size={15} />
          <span>{downloadedNote}</span>
        </div>
      )}

      {/* Trending Now — Wallpapers only, auto smooth scroll, compact display-only cards */}
      <div className="vignify-trending-block">
        <div className="vignify-subhead">
          <span className="vignify-subhead-badge">
            <Flame size={14} /> Trending Wallpapers
          </span>
        </div>
        <div className="vignify-trending-scroll" aria-label="Trending wallpapers">
          <div className="vignify-trending-track">
            {trendingWallpapers.map((item) => renderTrendingCard(item, "t1"))}
            {trendingWallpapers.map((item) => renderTrendingCard(item, "t2"))}
          </div>
        </div>
      </div>

      {/* Category tabs starting from Wallpapers (20 items each) */}
      <div className="vignify-catalog-block">
        <div className="vignify-filter-pills" role="tablist" aria-label="Filter showcase">
          {FILTER_TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={activeFilter === id}
              className={`vignify-filter-pill${activeFilter === id ? " is-active" : ""}`}
              onClick={() => setActiveFilter(id)}
            >
              <Icon size={14} />
              <span>{label}</span>
            </button>
          ))}
        </div>

        <div className="vignify-showcase-grid">
          {filteredItems.map((item) => renderCard(item))}
        </div>
      </div>

      {/* Item Detail Modal (title, description, comments, resolution download / purchase) */}
      {detailItem && (
        <div
          className="vignify-comment-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={detailItem.title}
        >
          <div className="vignify-detail-modal">
            <div className="vignify-comment-header">
              <div>
                <strong>{detailItem.title}</strong>
                <small>
                  by{" "}
                  <button
                    type="button"
                    className="vignify-inline-creator-btn"
                    onClick={() => {
                      const creator = detailItem.creator;
                      setDetailItem(null);
                      setCreatorModalName(creator);
                    }}
                  >
                    {detailItem.creator}
                  </button>{" "}
                  • {detailItem.badge} • {detailItem.priceLabel}
                </small>
              </div>
              <button
                type="button"
                onClick={() => setDetailItem(null)}
                aria-label="Close item detail"
              >
                <X size={18} />
              </button>
            </div>

            <div className="vignify-detail-preview-box">
              <Image
                src={detailItem.image}
                alt={detailItem.title}
                fill
                unoptimized
                sizes="(max-width: 640px) 90vw, 420px"
                className="vignify-showcase-img"
              />
            </div>

            <p className="vignify-detail-desc">{detailItem.description}</p>

            {/* Download (if Free or Purchased) OR Purchase (if ₹96) */}
            {detailItem.priceLabel === "Free" || purchasedIds[detailItem.id] ? (
              detailItem.kind === "wallpapers" ? (
                <div className="vignify-size-modal-list">
                  <p className="vignify-size-menu-title">
                    Download with resolution
                  </p>
                  {SCREEN_SIZES.map((sz) => (
                    <button
                      key={sz.id}
                      type="button"
                      className="vignify-size-option"
                      onClick={() =>
                        handleDownloadWithSize(detailItem, sz.label, sz.dims)
                      }
                    >
                      <span>{sz.label}</span>
                      <small>{sz.dims}</small>
                    </button>
                  ))}
                </div>
              ) : (
                <button
                  type="button"
                  className="vignify-purchase-btn"
                  onClick={() =>
                    handleDownloadWithSize(detailItem, detailItem.badge, "pack")
                  }
                >
                  <Download size={15} />
                  <span>Download {detailItem.badge}</span>
                </button>
              )
            ) : (
              <button
                type="button"
                className="vignify-purchase-btn is-paid"
                onClick={() => handlePurchase(detailItem)}
              >
                <span>Purchase for {detailItem.priceLabel}</span>
              </button>
            )}

            <div className="vignify-detail-comments">
              <p className="vignify-size-menu-title">Comments</p>
              <div className="vignify-comment-list">
                {[...(extraComments[detailItem.id] ?? []), ...detailItem.comments].map(
                  (c) => (
                    <div className="vignify-comment-row" key={c.id}>
                      <div className="vignify-comment-meta">
                        <strong>{c.author}</strong>
                        <span>{c.time}</span>
                      </div>
                      <p>{c.text}</p>
                    </div>
                  ),
                )}
              </div>
              <form
                className="vignify-comment-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!commentDraft.trim()) return;
                  const newEntry = {
                    id: `local-${Date.now()}`,
                    author: "@you",
                    text: commentDraft.trim(),
                    time: "Just now",
                  };
                  setExtraComments((prev) => ({
                    ...prev,
                    [detailItem.id]: [newEntry, ...(prev[detailItem.id] ?? [])],
                  }));
                  setCommentDraft("");
                }}
              >
                <input
                  type="text"
                  value={commentDraft}
                  onChange={(e) => setCommentDraft(e.target.value)}
                  placeholder="Write a comment..."
                  maxLength={240}
                />
                <button type="submit" aria-label="Post comment">
                  <Send size={15} />
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Creator Profile Modal */}
      {creatorModalName && (
        <div
          className="vignify-comment-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`Creator ${creatorModalName}`}
        >
          <div className="vignify-comment-modal">
            <div className="vignify-comment-header">
              <div>
                <strong>{creatorModalName}</strong>
                <small>Verified Vignify Creator</small>
              </div>
              <button
                type="button"
                onClick={() => setCreatorModalName(null)}
                aria-label="Close creator profile"
              >
                <X size={18} />
              </button>
            </div>
            <p className="vignify-detail-desc">
              {allItems.filter((i) => i.creator === creatorModalName).length}{" "}
              published customizations across wallpapers, themes, icons, and controls.
            </p>
            <div className="vignify-creator-items-list">
              {allItems
                .filter((i) => i.creator === creatorModalName)
                .slice(0, 6)
                .map((item) => (
                  <button
                    key={`creator-${item.id}`}
                    type="button"
                    className="vignify-size-option"
                    onClick={() => {
                      setCreatorModalName(null);
                      setDetailItem(item);
                    }}
                  >
                    <span>{item.title}</span>
                    <small>{item.priceLabel}</small>
                  </button>
                ))}
            </div>
          </div>
        </div>
      )}

      {commentItem && (
        <div
          className="vignify-comment-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`Comments for ${commentItem.title}`}
        >
          <div className="vignify-comment-modal">
            <div className="vignify-comment-header">
              <div>
                <strong>{commentItem.title}</strong>
                <small>by {commentItem.creator}</small>
              </div>
              <button
                type="button"
                onClick={() => setCommentItem(null)}
                aria-label="Close comments"
              >
                <X size={18} />
              </button>
            </div>

            <div className="vignify-comment-list">
              {[...(extraComments[commentItem.id] ?? []), ...commentItem.comments].map(
                (c) => (
                  <div className="vignify-comment-row" key={c.id}>
                    <div className="vignify-comment-meta">
                      <strong>{c.author}</strong>
                      <span>{c.time}</span>
                    </div>
                    <p>{c.text}</p>
                  </div>
                ),
              )}
            </div>

            <form className="vignify-comment-form" onSubmit={submitComment}>
              <input
                type="text"
                value={commentDraft}
                onChange={(e) => setCommentDraft(e.target.value)}
                placeholder="Write a comment..."
                maxLength={240}
              />
              <button type="submit" aria-label="Post comment">
                <Send size={15} />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

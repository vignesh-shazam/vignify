"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Bell,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleArrowDown,
  Compass,
  Crown,
  Flame,
  FolderHeart,
  Grid2x2,
  Heart,
  Image as ImageIcon,
  Layers,
  LayoutGrid,
  LogOut,
  Menu,
  MessageSquare,
  Music2,
  Palette,
  PlayCircle,
  Search,
  Settings,
  SlidersHorizontal,
  Sparkles,
  Upload,
  User,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { VignifyLogo } from "@vignify/ui";
import { createClient as createBrowserSupabaseClient } from "@vignify/supabase/client";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { formatCompactCount } from "@/lib/wallpapers-catalog";

export type ExploreWallpaperSummary = {
  id: string;
  title: string;
  style: string | null;
  downloadsCount: number;
  creatorHandle?: string;
};

export type ExploreViewer = {
  name: string;
  email: string;
  avatarUrl?: string | null;
};

type IconComponent = LucideIcon;

type CategoryFilterKey =
  | "All"
  | "Wallpapers"
  | "Themes"
  | "Icons"
  | "Ringtones"
  | "Widgets"
  | "Live Wallpapers"
  | "Controls";

const EXPLORE_NAV_ITEMS: readonly {
  label: string;
  href: string;
  Icon: IconComponent;
}[] = [
  { label: "Explore", href: "/explore", Icon: Compass },
  { label: "Wallpapers", href: "/wallpapers", Icon: ImageIcon },
  { label: "Themes", href: "/themes", Icon: Layers },
  { label: "Icons", href: "/icons", Icon: LayoutGrid },
  { label: "Ringtones", href: "/explore/ringtones", Icon: Music2 },
  { label: "Widgets", href: "/explore/widgets", Icon: Grid2x2 },
  { label: "Live Wallpapers", href: "/explore/live-wallpapers", Icon: PlayCircle },
  { label: "Controls", href: "/explore/setups", Icon: SlidersHorizontal },
];

const EXPLORE_SECONDARY_ITEMS: readonly {
  label: string;
  href: string;
  Icon: IconComponent;
}[] = [
  { label: "Creators", href: "/creator", Icon: Users },
  { label: "Community", href: "/about", Icon: MessageSquare },
];

const CATEGORY_CHIPS: readonly {
  key: CategoryFilterKey;
  label: string;
  href: string;
  Icon: IconComponent;
  slideIndex: number;
}[] = [
  { key: "All", label: "All", href: "/explore", Icon: Layers, slideIndex: 0 },
  { key: "Wallpapers", label: "Wallpapers", href: "/wallpapers", Icon: ImageIcon, slideIndex: 1 },
  { key: "Themes", label: "Themes", href: "/themes", Icon: Layers, slideIndex: 0 },
  { key: "Icons", label: "Icons", href: "/icons", Icon: LayoutGrid, slideIndex: 2 },
  { key: "Ringtones", label: "Ringtones", href: "/explore/ringtones", Icon: Music2, slideIndex: 3 },
  { key: "Widgets", label: "Widgets", href: "/explore/widgets", Icon: Grid2x2, slideIndex: 3 },
  { key: "Live Wallpapers", label: "Live Wallpapers", href: "/explore/live-wallpapers", Icon: PlayCircle, slideIndex: 1 },
  { key: "Controls", label: "Controls", href: "/explore/setups", Icon: SlidersHorizontal, slideIndex: 3 },
];

type FeaturedSlide = {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  gradientClass: string;
  waveImage: string;
  phones: [string, string, string, string];
};

const FEATURED_SLIDES: readonly FeaturedSlide[] = [
  {
    id: "themes-drop",
    eyebrow: "Featured Collection",
    title: "New Themes Collection",
    description: "Premium themes to give your phone a fresh, stunning look.",
    ctaLabel: "Explore Themes",
    ctaHref: "/themes",
    gradientClass: "from-[#1a0b46] via-[#4a148c] to-[#13296d]",
    waveImage: "/images/landing/hyperos-theme.jpg",
    phones: [
      "/images/landing/cyber-phone-art.jpg",
      "/images/landing/neon-city.jpg",
      "/images/landing/sunset-peaks.jpg",
      "/images/landing/hyperos-theme.jpg",
    ],
  },
  {
    id: "aurora-wallpapers",
    eyebrow: "4K AMOLED Drop",
    title: "Aurora & Cosmic Wallpapers",
    description: "Crisp ultra-HD landscapes and OLED gradients crafted by top creators.",
    ctaLabel: "Explore Wallpapers",
    ctaHref: "/wallpapers",
    gradientClass: "from-[#0a143e] via-[#3b1578] to-[#0f4c75]",
    waveImage: "/images/landing/cosmic-waves.jpg",
    phones: [
      "/images/landing/forest-mist.jpg",
      "/images/landing/sunset-peaks.jpg",
      "/images/landing/aurora-peaks.jpg",
      "/images/landing/dark-galaxy.jpg",
    ],
  },
  {
    id: "icon-packs",
    eyebrow: "Icon Studio",
    title: "Neon & Glass Icon Packs",
    description: "Adaptive glyph packs built for a clean, unified home screen grid.",
    ctaLabel: "Explore Icons",
    ctaHref: "/icons",
    gradientClass: "from-[#130d45] via-[#5b21b6] to-[#1d4ed8]",
    waveImage: "/images/landing/cosmic-waves.jpg",
    phones: [
      "/images/landing/dark-setups.jpg",
      "/images/landing/cyber-phone-art.jpg",
      "/images/landing/neon-city.jpg",
      "/images/landing/anime-world.jpg",
    ],
  },
  {
    id: "widgets-controls",
    eyebrow: "Audio & Widgets",
    title: "Glass Widgets & Ringtone Packs",
    description: "Expressive clock widgets, custom chimes, and sleek control panels.",
    ctaLabel: "Explore Widgets",
    ctaHref: "/explore/widgets",
    gradientClass: "from-[#1e0b42] via-[#701a75] to-[#1e3a8a]",
    waveImage: "/images/landing/hyperos-theme.jpg",
    phones: [
      "/images/landing/anime-night.jpg",
      "/images/landing/hyperos-theme.jpg",
      "/images/landing/cyber-phone-art.jpg",
      "/images/landing/forest-mist.jpg",
    ],
  },
];

type ShowcaseItem = {
  id: string;
  isLiveDb: boolean;
  category: CategoryFilterKey;
  title: string;
  creator: string;
  downloadsCount: number;
  downloadsLabel: string;
  imageSrc: string;
};

const CURATED_TRENDING_ITEMS: readonly ShowcaseItem[] = [
  {
    id: "curated-sunset-peaks",
    isLiveDb: false,
    category: "Wallpapers",
    title: "Sunset Peaks 4K",
    creator: "@naturearts",
    downloadsCount: 58200,
    downloadsLabel: "58.2K",
    imageSrc: "/images/landing/sunset-peaks.jpg",
  },
  {
    id: "curated-neon-city",
    isLiveDb: false,
    category: "Themes",
    title: "Neon City",
    creator: "@pixelverse",
    downloadsCount: 42100,
    downloadsLabel: "42.1K",
    imageSrc: "/images/landing/neon-city.jpg",
  },
  {
    id: "curated-fluid-gradient",
    isLiveDb: false,
    category: "Themes",
    title: "Fluid Gradient",
    creator: "@designhub",
    downloadsCount: 36700,
    downloadsLabel: "36.7K",
    imageSrc: "/images/landing/hyperos-theme.jpg",
  },
  {
    id: "curated-forest-mist",
    isLiveDb: false,
    category: "Wallpapers",
    title: "Forest Mist",
    creator: "@wildlooks",
    downloadsCount: 29400,
    downloadsLabel: "29.4K",
    imageSrc: "/images/landing/forest-mist.jpg",
  },
  {
    id: "curated-cosmic-waves",
    isLiveDb: false,
    category: "Live Wallpapers",
    title: "Cosmic Aurora",
    creator: "@spacecraft",
    downloadsCount: 24800,
    downloadsLabel: "24.8K",
    imageSrc: "/images/landing/cosmic-waves.jpg",
  },
  {
    id: "curated-dark-galaxy",
    isLiveDb: false,
    category: "Icons",
    title: "Prism Dark Icons",
    creator: "@iconforge",
    downloadsCount: 19600,
    downloadsLabel: "19.6K",
    imageSrc: "/images/landing/dark-setups.jpg",
  },
  {
    id: "curated-cyber-pulse",
    isLiveDb: false,
    category: "Widgets",
    title: "Cyber HUD Pack",
    creator: "@droidlab",
    downloadsCount: 16300,
    downloadsLabel: "16.3K",
    imageSrc: "/images/landing/cyber-phone-art.jpg",
  },
  {
    id: "curated-aurora-chimes",
    isLiveDb: false,
    category: "Ringtones",
    title: "Aurora Chimetones",
    creator: "@soundwave",
    downloadsCount: 12900,
    downloadsLabel: "12.9K",
    imageSrc: "/images/landing/aurora-peaks.jpg",
  },
  {
    id: "curated-midnight-controls",
    isLiveDb: false,
    category: "Controls",
    title: "Obsidian Controls",
    creator: "@uiworks",
    downloadsCount: 11400,
    downloadsLabel: "11.4K",
    imageSrc: "/images/landing/anime-night.jpg",
  },
];

type CategoryTile = {
  name: string;
  count: string;
  href: string;
  Icon: IconComponent;
  badgeClass: string;
};

const EXPLORE_CATEGORY_TILES: readonly CategoryTile[] = [
  {
    name: "Wallpapers",
    count: "25,600+",
    href: "/wallpapers",
    Icon: ImageIcon,
    badgeClass:
      "border-purple-400/35 bg-purple-500/20 text-[#c084fc] shadow-[0_0_18px_rgba(168,85,247,0.22)]",
  },
  {
    name: "Themes",
    count: "4,800+",
    href: "/themes",
    Icon: Layers,
    badgeClass:
      "border-indigo-400/35 bg-indigo-500/20 text-[#818cf8] shadow-[0_0_18px_rgba(99,102,241,0.22)]",
  },
  {
    name: "Icons",
    count: "12,300+",
    href: "/icons",
    Icon: Grid2x2,
    badgeClass:
      "border-cyan-400/35 bg-cyan-500/20 text-[#22d3ee] shadow-[0_0_18px_rgba(34,211,238,0.22)]",
  },
  {
    name: "Ringtones",
    count: "3,200+",
    href: "/explore/ringtones",
    Icon: Music2,
    badgeClass:
      "border-fuchsia-400/35 bg-fuchsia-500/20 text-[#f472b6] shadow-[0_0_18px_rgba(232,121,249,0.22)]",
  },
  {
    name: "Widgets",
    count: "5,100+",
    href: "/explore/widgets",
    Icon: LayoutGrid,
    badgeClass:
      "border-sky-400/35 bg-sky-500/20 text-[#38bdf8] shadow-[0_0_18px_rgba(56,189,248,0.22)]",
  },
  {
    name: "Live Wallpapers",
    count: "2,200+",
    href: "/explore/live-wallpapers",
    Icon: Settings,
    badgeClass:
      "border-purple-400/35 bg-purple-500/20 text-[#c084fc] shadow-[0_0_18px_rgba(168,85,247,0.22)]",
  },
  {
    name: "Controls",
    count: "1,400+",
    href: "/explore/setups",
    Icon: PlayCircle,
    badgeClass:
      "border-blue-400/35 bg-blue-500/20 text-[#38bdf8] shadow-[0_0_18px_rgba(59,130,246,0.22)]",
  },
  {
    name: "Collections",
    count: "950+",
    href: "/categories",
    Icon: Grid2x2,
    badgeClass:
      "border-pink-400/35 bg-pink-500/20 text-[#e879f9] shadow-[0_0_18px_rgba(236,72,153,0.22)]",
  },
];

export function readLocalClockLabel(): { time: string; date: string } {
  const now = new Date();
  const time = new Intl.DateTimeFormat(undefined, {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(now);
  const date = new Intl.DateTimeFormat(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  }).format(now);
  return { time, date };
}

function BecomeCreatorCard({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="v-exp-creator-card p-4">
      <div className="v-exp-creator-card__art" aria-hidden="true">
        <Image
          src="/images/landing/aurora-peaks.jpg"
          alt=""
          fill
          sizes="220px"
          className="object-cover object-bottom brightness-95 saturate-150"
        />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#1a0b41]/90 via-[#1b0b44]/65 to-transparent"
      />

      <div className="relative z-10">
        <Link
          href="/creator/upload"
          onClick={onNavigate}
          aria-label="Become a Creator"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-amber-400/25 bg-[#2d1652]/90 text-amber-400 shadow-inner transition hover:brightness-110"
        >
          <Crown size={16} aria-hidden="true" />
        </Link>
        <div className="v-exp-creator-body">
          <h2 className="mt-2.5 text-[15px] font-bold tracking-tight text-white">
            Become a Creator
          </h2>
          <p className="mt-1 text-[11.5px] leading-relaxed text-purple-100/75">
            Upload your creations, grow your audience and earn.
          </p>
          <Link
            href="/creator/upload"
            onClick={onNavigate}
            className="v-exp-flash-btn mt-3.5 inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#8b31f7] to-[#e522de] px-3.5 py-2 text-xs font-semibold text-white shadow-[0_6px_22px_rgba(217,70,239,0.45)]"
          >
            <span>Start Creating</span>
            <ArrowRight size={13} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}

function SidebarNavLinks({
  activeNav = "Explore",
  onNavigate,
}: {
  activeNav?: string;
  onNavigate?: () => void;
}) {
  return (
    <nav className="flex flex-col gap-1" aria-label="Explore sidebar">
      {EXPLORE_NAV_ITEMS.map(({ label, href, Icon }) => {
        const isActive = activeNav === label;
        return (
          <Link
            key={label}
            href={href}
            title={label}
            onClick={onNavigate}
            aria-current={isActive ? "page" : undefined}
            className={`v-exp-nav-link ${
              isActive ? "v-exp-nav-link--active v-exp-flash-btn" : ""
            }`}
          >
            <Icon size={17} className="shrink-0" aria-hidden="true" />
            <span className="v-exp-nav-label">{label}</span>
          </Link>
        );
      })}

      <div
        className="my-1.5 border-t border-purple-400/15"
        role="separator"
      />

      {EXPLORE_SECONDARY_ITEMS.map(({ label, href, Icon }) => {
        const isActive = activeNav === label;
        return (
          <Link
            key={label}
            href={href}
            title={label}
            onClick={onNavigate}
            aria-current={isActive ? "page" : undefined}
            className={`v-exp-nav-link ${
              isActive ? "v-exp-nav-link--active v-exp-flash-btn" : ""
            }`}
          >
            <Icon size={17} className="shrink-0" aria-hidden="true" />
            <span className="v-exp-nav-label">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export function ExploreSidebar({
  activeNav = "Explore",
}: {
  activeNav?: string;
}) {
  return (
    <div className="v-exp-sidebar-shell hidden lg:block">
      <aside className="v-exp-sidebar v-exp-sidebar--auto flex flex-col justify-between overflow-hidden">
        <div className="v-exp-no-scrollbar space-y-3.5 overflow-y-auto overflow-x-hidden">
          <Link
            href="/"
            className="flex items-center gap-2.5 px-[10px] py-1 text-[20px] font-extrabold tracking-tight text-white transition hover:opacity-90 active:scale-95"
            aria-label="Vignify home"
          >
            <VignifyLogo size={28} className="shrink-0" ariaLabel="Vignify mark" />
            <span className="v-exp-brand-text">Vignify</span>
          </Link>

          <SidebarNavLinks activeNav={activeNav} />
        </div>

        <div className="pt-3">
          <BecomeCreatorCard />
        </div>
      </aside>
    </div>
  );
}

export function ExploreMobileNav({
  activeNav = "Explore",
}: {
  activeNav?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open navigation menu"
        className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-indigo-400/25 bg-[#0c112a]/90 text-white transition hover:border-purple-400/60 active:scale-90 lg:hidden"
      >
        <Menu size={18} aria-hidden="true" />
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex bg-black/75 backdrop-blur-sm lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Explore navigation"
        >
          <div className="v-exp-no-scrollbar flex h-full w-64 flex-col justify-between overflow-y-auto border-r border-purple-500/20 bg-[#07071a] p-4">
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <Link
                  href="/"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2 text-lg font-extrabold text-white"
                >
                  <VignifyLogo size={26} ariaLabel="Vignify mark" />
                  <span>Vignify</span>
                </Link>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close navigation menu"
                  className="grid h-8 w-8 place-items-center rounded-lg text-slate-300 transition hover:bg-white/10 hover:text-white active:scale-90"
                >
                  <X size={18} aria-hidden="true" />
                </button>
              </div>

              <SidebarNavLinks
                activeNav={activeNav}
                onNavigate={() => setOpen(false)}
              />
            </div>

            <div className="pt-4">
              <BecomeCreatorCard onNavigate={() => setOpen(false)} />
            </div>
          </div>
          <button
            type="button"
            aria-label="Close navigation backdrop"
            className="flex-1"
            onClick={() => setOpen(false)}
          />
        </div>
      )}
    </>
  );
}

export function ExploreTopActions({ viewer }: { viewer: ExploreViewer }) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const actionsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(event: MouseEvent) {
      if (
        actionsRef.current &&
        !actionsRef.current.contains(event.target as Node)
      ) {
        setNotifOpen(false);
        setProfileOpen(false);
      }
    }
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setNotifOpen(false);
        setProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  async function handleLogout() {
    try {
      const supabase = createBrowserSupabaseClient();
      await supabase.auth.signOut();
    } catch {
      // Ignore sign-out errors
    }
    if (typeof window !== "undefined") {
      window.location.replace(new URL("/", window.location.origin).toString());
    }
  }

  return (
    <div ref={actionsRef} className="flex items-center gap-2.5">
      <div className="v-exp-theme-slot">
        <ThemeSwitcher compact />
      </div>

      <div className="relative">
        <button
          type="button"
          onClick={() => {
            setProfileOpen(false);
            setNotifOpen((o) => !o);
          }}
          aria-label="Notifications"
          aria-expanded={notifOpen}
          className="relative grid h-9 w-9 place-items-center rounded-full border border-indigo-400/25 bg-[#0c112a]/90 text-slate-200 transition hover:border-purple-400/60 hover:text-white active:scale-90"
        >
          <Bell size={16} aria-hidden="true" />
          <span className="sr-only">Notifications</span>
        </button>

        {notifOpen && (
          <div className="v-exp-popover-enter absolute right-0 top-full z-40 mt-2 w-64 rounded-2xl border border-indigo-400/30 bg-[#0b1028]/95 p-3.5 text-xs text-slate-200 shadow-2xl backdrop-blur-xl">
            <p className="font-semibold text-white">Notifications</p>
            <p className="mt-1 text-slate-400">
              You&apos;re all caught up! New trending drops will show here.
            </p>
          </div>
        )}
      </div>

      <div className="relative z-30">
        <button
          type="button"
          onClick={() => {
            setNotifOpen(false);
            setProfileOpen((o) => !o);
          }}
          aria-label="Profile menu"
          aria-expanded={profileOpen}
          className="grid h-9 w-9 place-items-center overflow-hidden rounded-full border border-sky-400/45 bg-[#0c112a]/90 text-[#38bdf8] shadow-[0_0_14px_rgba(56,189,248,0.2)] transition hover:border-sky-300/80 hover:text-white active:scale-90"
        >
          {viewer.avatarUrl ? (
            <Image
              src={viewer.avatarUrl}
              alt={viewer.name}
              width={36}
              height={36}
              className="h-full w-full object-cover"
            />
          ) : (
            <User size={16} aria-hidden="true" />
          )}
        </button>

        {profileOpen && (
          <div className="v-exp-popover-enter absolute right-0 top-full mt-2 flex w-56 flex-col gap-0.5 rounded-2xl border border-indigo-400/30 bg-[#0b1028]/95 p-2 shadow-2xl backdrop-blur-xl">
            <div className="mb-1 border-b border-white/10 px-2.5 pb-2 pt-1">
              <p className="truncate text-xs font-semibold text-white">
                {viewer.name}
              </p>
              {viewer.email && (
                <p className="truncate text-[11px] text-slate-400">
                  {viewer.email}
                </p>
              )}
            </div>

            {[
              { label: "Profile", href: "/profile", Icon: User },
              { label: "My Uploads", href: "/profile?tab=uploads", Icon: Upload },
              { label: "Liked Wallpapers", href: "/profile?tab=liked", Icon: Heart },
              { label: "Collections", href: "/profile?tab=collections", Icon: FolderHeart },
              { label: "Upload Content", href: "/creator/upload", Icon: Sparkles },
              { label: "Settings", href: "/profile?tab=settings", Icon: Settings },
            ].map(({ label, href, Icon }) => (
              <Link
                key={label}
                href={href}
                onClick={() => setProfileOpen(false)}
                className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium text-slate-200 transition hover:bg-white/10 hover:text-white active:scale-[0.98]"
              >
                <Icon size={14} className="text-[#67e8f9]" aria-hidden="true" />
                <span>{label}</span>
              </Link>
            ))}

            <div className="my-1 border-t border-white/10" role="separator" />
            {viewer.email ? (
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-semibold text-rose-300 transition hover:bg-rose-500/15 hover:text-rose-200 active:scale-[0.98]"
              >
                <LogOut size={14} aria-hidden="true" />
                <span>Log out</span>
              </button>
            ) : (
              <Link
                href="/?auth=login"
                onClick={() => setProfileOpen(false)}
                className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-semibold text-[#e879f9] transition hover:bg-purple-500/15 hover:text-white active:scale-[0.98]"
              >
                <Sparkles size={14} aria-hidden="true" />
                <span>Sign in to Vignify</span>
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export function ExploreTopBar({
  viewer,
  activeNav = "Explore",
  searchQuery,
  onSearchChange,
  onSearchSubmit,
}: {
  viewer: ExploreViewer;
  activeNav?: string;
  searchQuery?: string;
  onSearchChange?: (value: string) => void;
  onSearchSubmit?: (query: string) => void;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [localQuery, setLocalQuery] = useState("");
  const currentValue = searchQuery ?? localQuery;

  useEffect(() => {
    function handleShortcut(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        inputRef.current?.focus();
      }
    }
    document.addEventListener("keydown", handleShortcut);
    return () => document.removeEventListener("keydown", handleShortcut);
  }, []);

  function handleFormSubmit(event: FormEvent) {
    event.preventDefault();
    const trimmed = currentValue.trim();
    if (!trimmed) {
      inputRef.current?.focus();
      return;
    }
    if (onSearchSubmit) {
      onSearchSubmit(trimmed);
    } else {
      router.push(`/search?q=${encodeURIComponent(trimmed)}`);
    }
  }

  return (
    <header className="v-exp-topbar sticky top-0 z-30 flex h-[68px] items-center justify-between gap-4 px-4 sm:px-7">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <ExploreMobileNav activeNav={activeNav} />

        <form
          onSubmit={handleFormSubmit}
          className="v-exp-search-shell w-full max-w-[540px]"
          role="search"
        >
          <Search size={16} className="shrink-0 text-slate-400" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            value={currentValue}
            onChange={(event) => {
              const next = event.target.value;
              if (onSearchChange) {
                onSearchChange(next);
              } else {
                setLocalQuery(next);
              }
            }}
            placeholder="Search wallpapers, themes, icons, ringtones..."
            aria-label="Search wallpapers, themes, icons, ringtones"
            className="v-exp-search-input min-w-0 flex-1 bg-transparent text-[13px] text-white placeholder:text-slate-400 focus:outline-none"
          />
        </form>
      </div>

      <ExploreTopActions viewer={viewer} />
    </header>
  );
}

export function ExploreDashboard({
  viewer,
  trendingWallpapers,
}: {
  viewer: ExploreViewer;
  trendingWallpapers: ExploreWallpaperSummary[];
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<CategoryFilterKey>("All");
  const [slideIndex, setSlideIndex] = useState(0);
  const [isBannerHovered, setIsBannerHovered] = useState(false);
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});
  const [burstId, setBurstId] = useState<string | null>(null);
  const [downloadBoost, setDownloadBoost] = useState<Record<string, number>>({});
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [previewItem, setPreviewItem] = useState<ShowcaseItem | null>(null);
  const [clock, setClock] = useState<{ time: string; date: string } | null>(
    null,
  );

  useEffect(() => {
    const syncId = window.setTimeout(() => setClock(readLocalClockLabel()), 0);
    const intervalId = window.setInterval(
      () => setClock(readLocalClockLabel()),
      1000,
    );
    return () => {
      window.clearTimeout(syncId);
      window.clearInterval(intervalId);
    };
  }, []);

  useEffect(() => {
    if (isBannerHovered) return;
    const timer = window.setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % FEATURED_SLIDES.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [isBannerHovered]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setPreviewItem(null);
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  function showToast(msg: string) {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2400);
  }

  function handleCategoryClick(chip: (typeof CATEGORY_CHIPS)[number]) {
    setActiveCategory(chip.key);
    setSlideIndex(chip.slideIndex);
  }

  async function toggleLike(item: ShowcaseItem) {
    const nextLiked = !likedIds[item.id];
    setLikedIds((prev) => ({ ...prev, [item.id]: nextLiked }));
    setBurstId(item.id);
    window.setTimeout(() => {
      setBurstId((prev) => (prev === item.id ? null : prev));
    }, 400);

    if (item.isLiveDb) {
      try {
        await fetch("/api/favorites", {
          method: nextLiked ? "POST" : "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ wallpaperId: item.id }),
        });
      } catch {
        // Keep optimistic UI state on transient failure
      }
    }
  }

  function handleDownload(item: ShowcaseItem) {
    setDownloadBoost((prev) => ({
      ...prev,
      [item.id]: (prev[item.id] ?? 0) + 1,
    }));
    const downloadUrl = item.isLiveDb
      ? `/api/wallpapers/${item.id}/image?download=1`
      : item.imageSrc;

    const anchor = document.createElement("a");
    anchor.href = downloadUrl;
    anchor.download = `${item.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.jpg`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    showToast(`Downloading ${item.title}`);
  }

  const liveMapped: ShowcaseItem[] = trendingWallpapers.map((w) => ({
    id: w.id,
    isLiveDb: true,
    category: "Wallpapers",
    title: w.title,
    creator: w.creatorHandle ?? `@${(w.style || "vignify").toLowerCase()}`,
    downloadsCount: w.downloadsCount,
    downloadsLabel: formatCompactCount(Math.max(1, w.downloadsCount)),
    imageSrc: `/api/wallpapers/${w.id}/image`,
  }));

  const combinedCatalog: ShowcaseItem[] = [
    ...liveMapped,
    ...CURATED_TRENDING_ITEMS,
  ];

  const normalizedSearch = searchQuery.trim().toLowerCase();
  const visibleTrending = combinedCatalog
    .filter((item) => {
      if (activeCategory !== "All" && item.category !== activeCategory) {
        return false;
      }
      if (!normalizedSearch) return true;
      return (
        item.title.toLowerCase().includes(normalizedSearch) ||
        item.creator.toLowerCase().includes(normalizedSearch) ||
        item.category.toLowerCase().includes(normalizedSearch)
      );
    })
    .slice(0, 4);

  const fallbackTrending =
    visibleTrending.length > 0
      ? visibleTrending
      : combinedCatalog.slice(0, 4);

  const visibleCategories = normalizedSearch
    ? EXPLORE_CATEGORY_TILES.filter((cat) =>
        cat.name.toLowerCase().includes(normalizedSearch),
      )
    : EXPLORE_CATEGORY_TILES;

  const activeSlide = FEATURED_SLIDES[slideIndex];
  const displayClockTime = clock?.time ?? "10:08";
  const displayClockDate = clock?.date ?? "Wed, Jan 29";
  const activeChipObj =
    CATEGORY_CHIPS.find((c) => c.key === activeCategory) ?? CATEGORY_CHIPS[0];

  return (
    <div className="min-w-0 flex-1 flex flex-col">
      <ExploreTopBar
        viewer={viewer}
        activeNav="Explore"
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      {/* Main Content Container */}
      <main className="mx-auto w-full max-w-[1380px] flex-1 px-4 pb-10 pt-6 sm:px-7">
        {/* Explore Heading & Chips */}
        <div className="v-exp-rise mb-5">
          <h1 className="text-[28px] font-bold leading-tight tracking-tight text-white sm:text-[32px]">
            Explore
          </h1>
          <p className="mt-0.5 text-[13px] text-[#9aa3c2]">
            Discover the best Android customizations for your device.
          </p>

          <div
            className="mt-4 flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none"
            role="tablist"
            aria-label="Filter Explore by category"
          >
            {CATEGORY_CHIPS.map((chip) => {
              const Icon = chip.Icon;
              const isSelected = activeCategory === chip.key;
              return (
                <button
                  key={chip.key}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => handleCategoryClick(chip)}
                  className={`v-exp-chip inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold ${
                    isSelected
                      ? "v-exp-chip--active v-exp-flash-btn"
                      : "border-indigo-400/20 bg-[#0d1128]/90 text-slate-300 hover:border-purple-400/50 hover:text-white"
                  }`}
                >
                  <Icon size={13} aria-hidden="true" />
                  <span>{chip.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Featured Collection Carousel */}
        <section className="v-exp-rise mb-7" aria-label="Featured Collection">
          <div
            className={`v-exp-banner bg-gradient-to-r ${activeSlide.gradientClass} px-5 py-6 sm:px-7 sm:py-7`}
            onMouseEnter={() => setIsBannerHovered(true)}
            onMouseLeave={() => setIsBannerHovered(false)}
          >
            {/* Layered silky aurora background artwork */}
            <Image
              src={activeSlide.waveImage}
              alt=""
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 1120px"
              className="pointer-events-none object-cover object-center opacity-50 mix-blend-screen"
            />
            <div
              aria-hidden="true"
              className="v-exp-banner__wave-glow pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#d946ef]/35 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 right-1/4 h-64 w-80 rounded-full bg-[#38bdf8]/25 blur-3xl"
            />
            <div aria-hidden="true" className="v-exp-banner__sweep" />

            {/* Left Arrow */}
            <button
              type="button"
              aria-label="Previous featured slide"
              onClick={() =>
                setSlideIndex(
                  (i) => (i - 1 + FEATURED_SLIDES.length) % FEATURED_SLIDES.length,
                )
              }
              className="absolute left-3.5 top-1/2 z-20 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/35 text-white backdrop-blur-md transition hover:scale-105 hover:bg-black/60 active:scale-90 sm:inline-flex"
            >
              <ChevronLeft size={16} aria-hidden="true" />
            </button>

            <div className="relative z-10 flex items-center justify-between gap-6 sm:px-10">
              {/* Left Copy Block */}
              <div key={activeSlide.id} className="v-exp-slide-enter max-w-[400px]">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-300/25 bg-white/10 px-3 py-1 text-[11px] font-semibold text-purple-100 backdrop-blur-md">
                  <Sparkles
                    size={12}
                    className="v-exp-sparkle-twinkle text-amber-300"
                    aria-hidden="true"
                  />
                  {activeSlide.eyebrow}
                </span>

                <h2 className="mt-3 flex items-center gap-2 text-[22px] font-extrabold leading-tight tracking-tight text-white sm:text-[26px]">
                  <span>{activeSlide.title}</span>
                  <Sparkles
                    size={21}
                    className="v-exp-sparkle-twinkle shrink-0 text-amber-300"
                    aria-hidden="true"
                  />
                </h2>

                <p className="mt-2 max-w-[330px] text-[13px] leading-relaxed text-purple-100/80">
                  {activeSlide.description}
                </p>

                <Link
                  href={activeSlide.ctaHref}
                  className="v-exp-flash-btn mt-4 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#8f31f7] to-[#e522de] px-5 py-2.5 text-xs font-semibold text-white shadow-[0_10px_26px_rgba(217,70,239,0.45)]"
                >
                  <span>{activeSlide.ctaLabel}</span>
                  <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </div>

              {/* Right 4 Angled Android Phones Display */}
              <div
                className="relative hidden h-[205px] w-[390px] shrink-0 items-end justify-end pr-2 md:flex lg:w-[430px]"
                aria-hidden="true"
              >
                {/* Phone 1 — far left, tilted left */}
                <div className="v-exp-phone-float-1 relative -mr-4 mb-2 h-[126px] w-[66px] -rotate-[10deg] overflow-hidden rounded-[13px] border border-purple-300/35 bg-[#070a1d] p-[3px] shadow-2xl">
                  <div className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-[9px] p-1.5">
                    <Image
                      src={activeSlide.phones[0]}
                      alt=""
                      fill
                      sizes="70px"
                      className="object-cover"
                    />
                    <div className="relative z-10 text-center">
                      <span className="mx-auto block h-1 w-4 rounded-full bg-black/70" />
                      <p className="mt-1 text-[8px] font-bold text-white drop-shadow">
                        {displayClockTime}
                      </p>
                    </div>
                    <div className="relative z-10 flex justify-center gap-1 pb-0.5">
                      <span className="h-2.5 w-2.5 rounded bg-violet-500/85" />
                      <span className="h-2.5 w-2.5 rounded bg-cyan-400/85" />
                    </div>
                  </div>
                </div>

                {/* Phone 2 — mid left */}
                <div className="v-exp-phone-float-2 relative z-10 -mr-5 mb-1 h-[156px] w-[82px] -rotate-[5deg] overflow-hidden rounded-[15px] border border-purple-300/40 bg-[#070a1d] p-[3.5px] shadow-2xl">
                  <div className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-[11px] p-1.5">
                    <Image
                      src={activeSlide.phones[1]}
                      alt=""
                      fill
                      sizes="90px"
                      className="object-cover"
                    />
                    <div className="relative z-10 flex flex-col items-center">
                      <span className="h-1.5 w-6 rounded-full bg-black/80" />
                      <p className="mt-1.5 text-[11px] font-bold tracking-tight text-white drop-shadow">
                        {displayClockTime}
                      </p>
                    </div>
                    <div className="relative z-10 grid grid-cols-3 gap-1 rounded-md bg-black/40 p-1 backdrop-blur-sm">
                      <span className="grid h-3.5 place-items-center rounded bg-[#8b5cf6]/85 text-white">
                        <Palette size={7} />
                      </span>
                      <span className="grid h-3.5 place-items-center rounded bg-[#06b6d4]/85 text-white">
                        <ImageIcon size={7} />
                      </span>
                      <span className="grid h-3.5 place-items-center rounded bg-[#ec4899]/85 text-white">
                        <Music2 size={7} />
                      </span>
                    </div>
                  </div>
                </div>

                {/* Phone 3 — Tallest Center Focus */}
                <div className="v-exp-phone-float-3 relative z-30 h-[198px] w-[104px] overflow-hidden rounded-[18px] border-2 border-purple-300/55 bg-[#06091b] p-1 shadow-[0_18px_48px_rgba(0,0,0,0.75)]">
                  <div className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-[13px] p-2">
                    <Image
                      src={activeSlide.phones[2]}
                      alt=""
                      fill
                      sizes="110px"
                      className="object-cover"
                    />
                    <div className="relative z-10 flex flex-col items-center">
                      <span className="h-1.5 w-7 rounded-full bg-black/80" />
                      <p className="mt-2 text-[15px] font-extrabold leading-none tracking-tight text-white drop-shadow">
                        {displayClockTime}
                      </p>
                      <p className="mt-0.5 text-[5.5px] font-medium text-white/85">
                        {displayClockDate}
                      </p>
                    </div>
                    <div className="relative z-10 grid grid-cols-3 gap-1.5 rounded-xl bg-black/45 p-1.5 backdrop-blur-md">
                      <span className="grid h-5 place-items-center rounded-md bg-indigo-500/80 text-white">
                        <ImageIcon size={9} />
                      </span>
                      <span className="grid h-5 place-items-center rounded-md bg-fuchsia-500/80 text-white">
                        <Layers size={9} />
                      </span>
                      <span className="grid h-5 place-items-center rounded-md bg-cyan-500/80 text-white">
                        <Grid2x2 size={9} />
                      </span>
                      <span className="grid h-5 place-items-center rounded-md bg-sky-500/80 text-white">
                        <Camera size={9} />
                      </span>
                      <span className="grid h-5 place-items-center rounded-md bg-violet-500/80 text-white">
                        <Music2 size={9} />
                      </span>
                      <span className="grid h-5 place-items-center rounded-md bg-pink-500/80 text-white">
                        <SlidersHorizontal size={9} />
                      </span>
                    </div>
                  </div>
                </div>

                {/* Phone 4 — Far Right Tilted */}
                <div className="v-exp-phone-float-4 relative z-20 -ml-5 mb-1.5 h-[168px] w-[88px] rotate-[7deg] overflow-hidden rounded-[16px] border border-purple-300/40 bg-[#070a1d] p-[3.5px] shadow-2xl">
                  <div className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-[12px] p-1.5">
                    <Image
                      src={activeSlide.phones[3]}
                      alt=""
                      fill
                      sizes="95px"
                      className="object-cover"
                    />
                    <div className="relative z-10 flex flex-col items-center">
                      <span className="h-1.5 w-6 rounded-full bg-black/80" />
                      <p className="mt-1.5 text-[11px] font-bold tracking-tight text-white drop-shadow">
                        {displayClockTime}
                      </p>
                    </div>
                    <div className="relative z-10 grid grid-cols-3 gap-1 rounded-lg bg-black/35 p-1.5 backdrop-blur-md">
                      {Array.from({ length: 6 }).map((_, idx) => (
                        <span
                          key={idx}
                          className="h-3.5 rounded bg-gradient-to-br from-purple-400/80 to-pink-500/80"
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Arrow */}
            <button
              type="button"
              aria-label="Next featured slide"
              onClick={() =>
                setSlideIndex((i) => (i + 1) % FEATURED_SLIDES.length)
              }
              className="absolute right-3.5 top-1/2 z-20 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/35 text-white backdrop-blur-md transition hover:scale-105 hover:bg-black/60 active:scale-90 sm:inline-flex"
            >
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          </div>

          {/* Pagination Dots */}
          <div className="mt-3 flex items-center justify-center gap-1.5">
            {FEATURED_SLIDES.map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                aria-label={`Show slide ${idx + 1}: ${slide.title}`}
                onClick={() => setSlideIndex(idx)}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  idx === slideIndex
                    ? "w-5 bg-[#e922d9] shadow-[0_0_10px_rgba(233,34,217,0.85)]"
                    : "w-1.5 bg-white/25 hover:bg-white/50"
                }`}
              />
            ))}
          </div>
        </section>

        {/* Trending Now */}
        <section className="v-exp-rise mb-8" aria-label="Trending Now">
          <div className="mb-3.5 flex items-center justify-between gap-4">
            <h2 className="inline-flex items-center gap-2 text-[17px] font-bold tracking-tight text-white">
              <Flame
                size={19}
                className="text-orange-400 drop-shadow-[0_0_8px_rgba(251,146,60,0.65)]"
                aria-hidden="true"
              />
              <span>
                {activeCategory === "All"
                  ? "Trending Now"
                  : `Trending ${activeCategory}`}
              </span>
            </h2>

            <Link
              href={
                activeCategory === "All"
                  ? "/search?sort=trending"
                  : activeChipObj.href
              }
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#d946ef] transition hover:text-white active:scale-95"
            >
              <span>View All</span>
              <ArrowRight size={13} aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {fallbackTrending.map((item) => {
              const liked = Boolean(likedIds[item.id]);
              const boostedCount =
                item.downloadsCount + (downloadBoost[item.id] ?? 0);
              const countDisplay =
                downloadBoost[item.id] && item.downloadsCount < 1000
                  ? formatCompactCount(boostedCount)
                  : item.downloadsLabel;

              return (
                <article
                  key={item.id}
                  className="v-exp-card group rounded-[18px] p-2"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[12px] bg-[#090d22]">
                    {item.isLiveDb ? (
                      <Link
                        href={`/wallpapers/${item.id}`}
                        className="block h-full w-full"
                      >
                        <Image
                          src={item.imageSrc}
                          alt={item.title}
                          fill
                          unoptimized
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 280px"
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setPreviewItem(item)}
                        aria-label={`Preview ${item.title}`}
                        className="block h-full w-full text-left"
                      >
                        <Image
                          src={item.imageSrc}
                          alt={item.title}
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 280px"
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => void toggleLike(item)}
                      aria-label={
                        liked
                          ? `Remove ${item.title} from favorites`
                          : `Favorite ${item.title}`
                      }
                      aria-pressed={liked}
                      className={`absolute right-2.5 top-2.5 z-10 grid h-8 w-8 place-items-center rounded-full border border-white/25 bg-black/45 backdrop-blur-md transition hover:scale-110 hover:bg-black/65 active:scale-90 ${
                        burstId === item.id ? "v-exp-heart-pop" : ""
                      }`}
                    >
                      <Heart
                        size={15}
                        className={
                          liked
                            ? "fill-rose-500 text-rose-500"
                            : "text-white/90"
                        }
                        aria-hidden="true"
                      />
                    </button>
                  </div>

                  <div className="mt-2.5 flex items-end justify-between gap-2 px-1 pb-1">
                    <div className="min-w-0">
                      <p className="truncate text-[13.5px] font-bold text-white">
                        {item.title}
                      </p>
                      <p className="mt-0.5 truncate text-[11.5px] text-[#94a3b8]">
                        {item.creator}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDownload(item)}
                      aria-label={`Download ${item.title}`}
                      className="inline-flex shrink-0 items-center gap-1 rounded-full px-1.5 py-1 text-[11.5px] font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white active:scale-90"
                    >
                      <span>{countDisplay}</span>
                      <CircleArrowDown size={15} aria-hidden="true" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Explore by Category */}
        <section className="v-exp-rise" aria-label="Explore by Category">
          <h2 className="mb-3.5 text-[17px] font-bold tracking-tight text-white">
            Explore by Category
          </h2>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {visibleCategories.map(({ name, count, href, Icon, badgeClass }) => (
              <Link
                key={name}
                href={href}
                className="v-exp-card group flex items-center justify-between rounded-2xl px-4 py-3.5"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-transform duration-200 group-hover:scale-105 ${badgeClass}`}
                  >
                    <Icon size={18} aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-[13.5px] font-bold text-white">{name}</p>
                    <p className="text-[12px] text-[#94a3b8]">{count}</p>
                  </div>
                </div>

                <ChevronRight
                  size={16}
                  className="shrink-0 text-slate-400 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-white"
                  aria-hidden="true"
                />
              </Link>
            ))}
          </div>
        </section>
      </main>

      {/* Interactive Showcase Preview Modal */}
      {previewItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label={previewItem.title}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setPreviewItem(null);
          }}
        >
          <div className="v-exp-popover-enter relative w-full max-w-xl overflow-hidden rounded-3xl border border-purple-400/35 bg-[#090d22] p-4 shadow-2xl">
            <button
              type="button"
              onClick={() => setPreviewItem(null)}
              aria-label="Close preview"
              className="absolute right-4 top-4 z-10 grid h-8 w-8 place-items-center rounded-full border border-white/20 bg-black/50 text-white backdrop-blur-md transition hover:bg-black/75 active:scale-90"
            >
              <X size={16} aria-hidden="true" />
            </button>

            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl">
              <Image
                src={previewItem.imageSrc}
                alt={previewItem.title}
                fill
                sizes="(max-width: 640px) 100vw, 560px"
                className="object-cover"
              />
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 px-1">
              <div>
                <h3 className="text-base font-bold text-white">
                  {previewItem.title}
                </h3>
                <p className="text-xs text-slate-400">
                  {previewItem.creator} · {previewItem.category}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void toggleLike(previewItem)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-white/10 active:scale-95"
                >
                  <Heart
                    size={14}
                    className={
                      likedIds[previewItem.id]
                        ? "fill-rose-500 text-rose-500"
                        : "text-white"
                    }
                    aria-hidden="true"
                  />
                  <span>{likedIds[previewItem.id] ? "Favorited" : "Favorite"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDownload(previewItem)}
                  className="v-exp-flash-btn inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#8b31f7] to-[#e522de] px-4 py-2 text-xs font-semibold text-white shadow-lg"
                >
                  <CircleArrowDown size={14} aria-hidden="true" />
                  <span>Download</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Download / Action Toast */}
      {toastMessage && (
        <div
          role="status"
          className="vignify-download-toast"
        >
          <Check size={15} aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}

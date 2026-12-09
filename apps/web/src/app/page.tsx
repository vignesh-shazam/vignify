import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import {
  Camera,
  Crown,
  Download,
  Layers,
  LayoutGrid,
  MessageCircle,
  Music2,
  Play,
  PlayCircle,
  SlidersHorizontal,
  Sparkles,
  Star,
  Users,
  Zap,
} from "lucide-react";
import { VignifyLogo } from "@vignify/ui";
import {
  LandingAuthButton,
  LandingAuthProvider,
} from "@/components/landing-auth";
import { LandingHeader } from "@/components/LandingHeader";
import { LandingHeroPhones } from "@/components/LandingHeroPhones";
import {
  LandingTrendingCarousel,
  type TrendingCardItem,
} from "@/components/LandingTrendingCarousel";
import {
  AndroidHeadIcon,
  BracketGridIcon,
  MinimalIconsCollectionArtwork,
} from "@/components/LandingVisualPreviews";
import { getPublishedWallpapers } from "@/lib/public-wallpapers";
import { createClient } from "@vignify/supabase/server";

const HERO_CATEGORIES = [
  {
    name: "Wallpapers",
    sub: "Stunning 4K & HD",
    href: "/explore/wallpapers",
    Icon: Zap,
    iconTone: "v-strip-icon--purple",
  },
  {
    name: "Themes",
    sub: "Complete UI themes",
    href: "/explore/themes",
    Icon: Layers,
    iconTone: "v-strip-icon--magenta",
  },
  {
    name: "Icons",
    sub: "Unique icon packs",
    href: "/explore/icon-packs",
    Icon: BracketGridIcon,
    iconTone: "v-strip-icon--indigo",
  },
  {
    name: "Ringtones",
    sub: "Custom ringtones",
    href: "/explore/ringtones",
    Icon: Music2,
    iconTone: "v-strip-icon--pink",
  },
  {
    name: "Widgets",
    sub: "Useful & stylish",
    href: "/explore/widgets",
    Icon: LayoutGrid,
    iconTone: "v-strip-icon--cyan",
  },
  {
    name: "Live Wallpapers",
    sub: "Dynamic & animated",
    href: "/explore/live-wallpapers",
    Icon: PlayCircle,
    iconTone: "v-strip-icon--rose",
  },
  {
    name: "Controls",
    sub: "Personalize your system",
    href: "/explore/setups",
    Icon: SlidersHorizontal,
    iconTone: "v-strip-icon--sky",
  },
] as const;

const FEATURED_COLLECTIONS = [
  {
    name: "Nature Vibes",
    count: "120+ items",
    href: "/explore/wallpapers",
    image: "/images/landing/sunset-peaks.jpg",
  },
  {
    name: "Dark Setups",
    count: "85+ items",
    href: "/explore/setups",
    image: "/images/landing/dark-setups.jpg",
  },
  {
    name: "Minimal Icons",
    count: "300+ items",
    href: "/explore/icon-packs",
    artworkKind: "minimal-icons-collection" as const,
  },
  {
    name: "HyperOS Style",
    count: "90+ items",
    href: "/explore/themes",
    image: "/images/landing/hyperos-theme.jpg",
  },
  {
    name: "Anime World",
    count: "150+ items",
    href: "/explore/live-wallpapers",
    image: "/images/landing/anime-world.jpg",
  },
];

function formatCompactCount(count: number): string {
  if (count >= 1_000_000) {
    return `${(count / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  }
  if (count >= 1_000) {
    return `${(count / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
  }
  return count.toLocaleString("en-US");
}

async function TrendingCarouselLoader() {
  const result = await getPublishedWallpapers(undefined, {
    limit: 16,
    sort: "trending",
  });

  if (result.status !== "ready" || result.wallpapers.length === 0) {
    return <LandingTrendingCarousel liveItems={[]} />;
  }

  const creatorIds = [
    ...new Set(result.wallpapers.map((w) => w.creator_id).filter(Boolean)),
  ];
  const creatorMap = new Map<string, string>();

  if (creatorIds.length > 0) {
    try {
      const supabase = await createClient();
      const { data: profiles } = await supabase
        .from("profiles")
        .select("id,username,display_name")
        .in("id", creatorIds);

      for (const profile of profiles ?? []) {
        const label = profile.username
          ? `@${profile.username}`
          : profile.display_name || "@vignify";
        creatorMap.set(profile.id, label);
      }
    } catch {
      // Fallback gracefully if profiles table lookup fails
    }
  }

  const liveItems: TrendingCardItem[] = result.wallpapers.map((wallpaper) => ({
    id: `live-${wallpaper.id}`,
    title: wallpaper.title,
    creator: creatorMap.get(wallpaper.creator_id) ?? "@vignify",
    downloads: formatCompactCount(Math.max(0, wallpaper.downloads_count)),
    likes: formatCompactCount(Math.max(0, wallpaper.likes_count)),
    image: `/api/wallpapers/${wallpaper.id}/image`,
  }));

  return <LandingTrendingCarousel liveItems={liveItems} />;
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{
    auth?: string | string[];
    next?: string | string[];
    authError?: string | string[];
  }>;
}) {
  const { auth, next, authError } = await searchParams;
  const requestedMode = Array.isArray(auth) ? auth[0] : auth;
  const requestedNext = Array.isArray(next) ? next[0] : next;
  const requestedAuthError = Array.isArray(authError) ? authError[0] : authError;
  const initialError =
    requestedAuthError === "google"
      ? "Google sign-in could not be completed. Please try again."
      : "";
  const nextPath =
    typeof requestedNext === "string" &&
      requestedNext.startsWith("/") &&
      !requestedNext.startsWith("//")
      ? requestedNext
      : null;
  const initialMode =
    requestedMode === "login" ||
      requestedMode === "signup" ||
      requestedMode === "forgot" ||
      requestedMode === "reset"
      ? requestedMode
      : null;

  let initialUser: { name: string; email: string } | null = null;
  if (
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() &&
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim()
  ) {
    try {
      const supabase = await createClient();
      const { data } = await supabase.auth.getUser();
      if (data.user) {
        const email = data.user.email ?? "";
        const name =
          (typeof data.user.user_metadata?.full_name === "string" &&
            data.user.user_metadata.full_name) ||
          (typeof data.user.user_metadata?.name === "string" &&
            data.user.user_metadata.name) ||
          email.split("@")[0] ||
          "Vignify member";
        initialUser = { name, email };
      }
    } catch {
      // Ignore auth lookup errors on landing page
    }
  }

  if (initialUser && (initialMode === "login" || initialMode === "signup")) {
    redirect(nextPath ?? "/explore");
  }

  return (
    <LandingAuthProvider
      key={initialUser?.email ?? "guest"}
      initialMode={initialMode}
      nextPath={nextPath}
      initialUser={initialUser}
      initialError={initialError}
    >
      <div className="v-landing-root">
        {/* Cosmic Space & Twinkling Starfield Backdrop */}
        <div className="v-landing-backdrop" aria-hidden="true">
          <div className="v-landing-hero-art">
            <Image
              src="/images/landing/hero-stage.jpg"
              alt=""
              fill
              priority
              sizes="100vw"
              className="object-cover object-center opacity-75"
            />
            <div className="v-landing-hero-art__vignette" />
          </div>
          <span className="v-landing-glow v-landing-glow--left" />
          <span className="v-landing-glow v-landing-glow--right" />
          <span className="v-landing-stars" />
        </div>

        <LandingHeader />

        <main className="v-landing-main">
          {/* HERO SECTION */}
          <section className="v-landing-hero" aria-label="Hero">
            <div className="v-landing-container v-landing-hero__grid">
              <div className="v-landing-hero__copy">
                <div className="v-hero-badge">
                  <AndroidHeadIcon size={15} />
                  <span>Android Customization Marketplace</span>
                </div>

                <h1 className="v-hero-title">
                  Make Your{" "}
                  <span className="v-hero-title__android">
                    Android
                    <svg
                      className="v-hero-title__swoosh"
                      viewBox="0 0 220 14"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M4 10C65 3 145 2 216 9"
                        stroke="url(#v-hero-swoosh-grad)"
                        strokeWidth="3"
                        strokeLinecap="round"
                      />
                      <defs>
                        <linearGradient
                          id="v-hero-swoosh-grad"
                          x1="4"
                          y1="10"
                          x2="216"
                          y2="9"
                          gradientUnits="userSpaceOnUse"
                        >
                          <stop offset="0%" stopColor="#a855f7" stopOpacity="0.1" />
                          <stop offset="45%" stopColor="#e879f9" />
                          <stop offset="100%" stopColor="#c084fc" stopOpacity="0.1" />
                        </linearGradient>
                      </defs>
                    </svg>
                  </span>
                  <br />
                  Truly <span className="v-hero-title__yours">Yours</span>
                </h1>

                <p className="v-hero-desc">
                  Discover premium wallpapers, themes, icon packs, ringtones,
                  widgets, live wallpapers and more — from talented creators
                  around the world.
                </p>

                <div className="v-hero-actions">
                  <LandingAuthButton
                    mode="login"
                    authenticatedHref="/explore"
                    className="v-landing-btn-primary"
                  >
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 100 100"
                      fill="none"
                      xmlns="http://w3.org"
                      aria-hidden="true"
                    >
                      {/* Top-left pink star */}
                      <path d="M28 6C31 18 38 25 50 28C38 31 31 38 28 50C25 38 18 31 6 28C18 25 25 18 28 6Z" fill="#F8C4BC" />
                      {/* Right magenta star */}
                      <path d="M78 24C80 32 85 37 93 39C85 41 80 46 78 54C76 46 71 41 63 39C71 37 76 32 78 24Z" fill="#EB739B" />
                      {/* Main yellow star */}
                      <path d="M51 33C56 51 66 61 84 66C66 71 56 81 51 99C46 81 36 71 18 66C36 61 46 51 51 33Z" fill="#FFC833" />
                      {/* Accent dots */}
                      <circle cx="62" cy="17" r="4" fill="#3B9DF8" />
                      <circle cx="14" cy="52" r="4" fill="#EF3E0C" />
                      <circle cx="74" cy="87" r="4" fill="#EB739B" />
                    </svg>
                    <span>Explore Now</span>
                  </LandingAuthButton>

                  <LandingAuthButton className="v-landing-btn-outline">
                    <Crown
                      size={16}
                      className="text-[#fbbf24] v-btn-crown"
                      aria-hidden="true"
                    />
                    <span>Become a Creator</span>
                  </LandingAuthButton>
                </div>

                <div
                  className="v-hero-stats"
                  aria-label="Vignify marketplace statistics"
                >
                  <div className="v-hero-stat">
                    <Download
                      size={18}
                      className="v-hero-stat__icon"
                      aria-hidden="true"
                    />
                    <div>
                      <strong>1M+</strong>
                      <span>Downloads</span>
                    </div>
                  </div>

                  <div className="v-hero-stat">
                    <Users
                      size={18}
                      className="v-hero-stat__icon"
                      aria-hidden="true"
                    />
                    <div>
                      <strong>50K+</strong>
                      <span>Creators</span>
                    </div>
                  </div>

                  <div className="v-hero-stat">
                    <Layers
                      size={18}
                      className="v-hero-stat__icon"
                      aria-hidden="true"
                    />
                    <div>
                      <strong>100K+</strong>
                      <span>Customizations</span>
                    </div>
                  </div>

                  <div className="v-hero-stat">
                    <Star
                      size={18}
                      className="v-hero-stat__icon"
                      aria-hidden="true"
                    />
                    <div className="flex flex-col">
                      <div className="inline-flex items-center gap-1 font-bold whitespace-nowrap">
                        <strong>4.8</strong>
                        <strong className="text-[#ffe100] text-lg">★</strong>
                      </div>
                      <span className="text-xs text-gray-500">User Rating</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="v-landing-hero__visual">
                <LandingHeroPhones />
              </div>
            </div>
          </section>

          {/* 7-CATEGORY GLASS CARDS STRIP */}
          <section
            className="v-landing-strip"
            aria-label="Customization categories"
          >
            <div className="v-landing-container">
              <div className="v-landing-strip__grid">
                {HERO_CATEGORIES.map(({ name, sub, href, Icon, iconTone }, idx) => (
                  <Link
                    key={name}
                    href={href}
                    className="v-strip-card"
                    style={{ animationDelay: `${idx * 55}ms` }}
                  >
                    <span className="v-card-flash" aria-hidden="true" />
                    <span className={`v-strip-card__icon ${iconTone}`}>
                      <Icon size={21} aria-hidden="true" />
                    </span>
                    <strong>{name}</strong>
                    <small>{sub}</small>
                  </Link>
                ))}
              </div>
            </div>
          </section>

          {/* TRENDING NOW CAROUSEL */}
          <Suspense fallback={<LandingTrendingCarousel />}>
            <TrendingCarouselLoader />
          </Suspense>

          {/* FEATURED COLLECTIONS */}
          <section
            className="v-landing-section v-landing-section--collections"
            aria-label="Featured Collections"
          >
            <div className="v-landing-container">
              <div className="v-landing-section-head">
                <div className="v-landing-section-head__left">
                  <span
                    className="v-landing-section-icon v-landing-section-icon--sparkles"
                    aria-hidden="true"
                  >
                    <Sparkles size={21} fill="currentColor" />
                  </span>
                  <div>
                    <h2>Featured Collections</h2>
                    <p>Handpicked collections to transform your device.</p>
                  </div>
                </div>
              </div>

              <div className="v-featured-grid">
                {FEATURED_COLLECTIONS.map((collection) => (
                  <Link
                    key={collection.name}
                    href={collection.href}
                    className="v-featured-card group"
                  >
                    <div className="v-featured-card__media">
                      {collection.artworkKind === "minimal-icons-collection" ? (
                        <MinimalIconsCollectionArtwork />
                      ) : collection.image ? (
                        <Image
                          src={collection.image}
                          alt={collection.name}
                          fill
                          sizes="(max-width: 640px) 48vw, 20vw"
                          className="v-featured-card__img"
                        />
                      ) : null}
                      <span className="v-card-flash" aria-hidden="true" />
                    </div>
                    <div className="v-featured-card__info">
                      <strong>{collection.name}</strong>
                      <small>{collection.count}</small>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        </main>

        {/* COMPACT DARK FOOTER */}
        <footer className="v-landing-footer">
          <div className="v-landing-container v-landing-footer__inner">
            <div className="flex items-center gap-3">
              <Link
                href="/"
                className="v-landing-brand"
                aria-label="Vignify home"
              >
                <VignifyLogo size={24} ariaLabel="Vignify mark" />
                <span>Vignify</span>
              </Link>
              <span className="hidden text-xs text-slate-400 sm:inline">
                Your Android Customization Hub
              </span>
            </div>

            <nav
              className="flex flex-wrap items-center gap-5 text-xs text-slate-400"
              aria-label="Footer navigation"
            >
              <LandingAuthButton
                mode="login"
                authenticatedHref="/explore"
                className="transition hover:text-white"
              >
                Explore
              </LandingAuthButton>
              <Link href="/categories" className="transition hover:text-white">
                Categories
              </Link>
              <Link href="/creator" className="transition hover:text-white">
                Creators
              </Link>
              <Link href="/about" className="transition hover:text-white">
                About
              </Link>
              <Link href="/help" className="transition hover:text-white">
                Help
              </Link>
              <Link href="/privacy" className="transition hover:text-white">
                Privacy
              </Link>
              <Link href="/terms" className="transition hover:text-white">
                Terms
              </Link>
            </nav>

            <div className="flex items-center gap-4">
              <div
                className="flex items-center gap-3 text-slate-300"
                aria-label="Social channels"
              >
                <span aria-label="YouTube" className="transition hover:text-white">
                  <Play size={14} fill="currentColor" aria-hidden="true" />
                </span>
                <span aria-label="X" className="text-xs font-bold transition hover:text-white">
                  𝕏
                </span>
                <span aria-label="Instagram" className="transition hover:text-white">
                  <Camera size={14} aria-hidden="true" />
                </span>
                <span aria-label="Discord" className="transition hover:text-white">
                  <MessageCircle size={14} aria-hidden="true" />
                </span>
              </div>
              <span className="text-xs text-slate-500">
                © {new Date().getFullYear()} Vignify.
              </span>
            </div>
          </div>
        </footer>
      </div>
    </LandingAuthProvider>
  );
}

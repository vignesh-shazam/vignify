import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  ArrowDownToLine,
  ArrowLeft,
  BadgeCheck,
  ChevronRight,
  Crown,
  Heart,
  Layers,
  LayoutGrid,
  MapPin,
  Sparkles,
  Wallpaper,
} from "lucide-react";
import { isValidUuid } from "@vignify/shared";
import { createClient } from "@vignify/supabase/server";
import { getOptionalExploreViewer } from "@/lib/explore-viewer";
import {
  CURATED_ICON_PACKS,
  type CatalogIconPackItem,
} from "@/lib/icons-catalog";
import { CURATED_THEMES, type CatalogThemeItem } from "@/lib/themes-catalog";
import {
  CREATOR_DIRECTORY,
  CURATED_WALLPAPERS,
  formatCompactCount,
  mapPublicWallpaperToCatalogItem,
  type CatalogWallpaperItem,
} from "@/lib/wallpapers-catalog";
import { ExploreSidebar, ExploreTopBar } from "../../explore/explore-client";
import "../../explore/explore.css";

type CreatorPageProps = {
  params: Promise<{ handle: string }>;
};

function normalizeHandleSlug(raw: string): string {
  return decodeURIComponent(raw).replace(/^@+/, "").trim().toLowerCase();
}

async function loadDbCreator(slug: string) {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ||
    !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim()
  ) {
    return null;
  }

  try {
    const supabase = await createClient();
    const isUuid = isValidUuid(slug);

    const profileQuery = isUuid
      ? supabase
          .from("profiles")
          .select("id,username,display_name,bio,location,is_verified_creator")
          .eq("id", slug)
          .maybeSingle()
      : supabase
          .from("profiles")
          .select("id,username,display_name,bio,location,is_verified_creator")
          .eq("username", slug)
          .maybeSingle();

    const { data: profile } = await profileQuery;
    const creatorId = profile?.id ?? (isUuid ? slug : null);
    if (!creatorId) return null;

    const { data: rows } = await supabase
      .from("wallpapers")
      .select(
        "id,title,description,creator_id,created_at,style,resolution,is_free,price_inr,downloads_count,views_count,likes_count",
      )
      .eq("creator_id", creatorId)
      .eq("status", "published")
      .is("deleted_at", null)
      .order("downloads_count", { ascending: false })
      .limit(36);

    const mapped = (rows ?? []).map((row) =>
      mapPublicWallpaperToCatalogItem({
        ...row,
        creator_username: profile?.username ?? null,
        creator_display_name: profile?.display_name || null,
        creator_verified: Boolean(profile?.is_verified_creator),
      }),
    );

    if (!profile && mapped.length === 0) {
      return null;
    }

    const displayName =
      profile?.display_name?.trim() ||
      (profile?.username ? `@${profile.username}` : "Community Creator");
    const handle = profile?.username
      ? `@${profile.username}`
      : "@creator";

    return {
      handle,
      displayName,
      bio:
        profile?.bio?.trim() ||
        "Independent Android customization creator publishing curated artworks on Vignify.",
      location: profile?.location?.trim() || "Vignify Creator",
      verified: Boolean(profile?.is_verified_creator),
      accent: "from-violet-500 to-cyan-500",
      wallpapers: mapped,
    };
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: CreatorPageProps): Promise<Metadata> {
  const { handle } = await params;
  const slug = normalizeHandleSlug(handle);
  const curated = CREATOR_DIRECTORY[slug];

  if (curated) {
    return {
      title: `${curated.displayName} (${curated.handle}) | Vignify`,
      description: curated.bio,
    };
  }

  const dbCreator = await loadDbCreator(slug);
  if (dbCreator) {
    return {
      title: `${dbCreator.displayName} (${dbCreator.handle}) | Vignify`,
      description: dbCreator.bio,
    };
  }

  return {
    title: "Creator Profile | Vignify",
  };
}

export default async function CreatorProfilePage({ params }: CreatorPageProps) {
  const { handle } = await params;
  const slug = normalizeHandleSlug(handle);

  const [viewer, dbCreator] = await Promise.all([
    getOptionalExploreViewer(),
    loadDbCreator(slug),
  ]);

  const curatedMeta = CREATOR_DIRECTORY[slug];
  const curatedItems: CatalogWallpaperItem[] = CURATED_WALLPAPERS.filter(
    (item) => item.creatorSlug.toLowerCase() === slug,
  );
  const creatorThemes: CatalogThemeItem[] = CURATED_THEMES.filter(
    (item) => item.creatorSlug.toLowerCase() === slug,
  );
  const creatorIcons: CatalogIconPackItem[] = CURATED_ICON_PACKS.filter(
    (item) => item.creatorSlug.toLowerCase() === slug,
  );

  if (
    !dbCreator &&
    !curatedMeta &&
    curatedItems.length === 0 &&
    creatorThemes.length === 0 &&
    creatorIcons.length === 0
  ) {
    notFound();
  }

  const profile = dbCreator ?? {
    handle: curatedMeta?.handle ?? `@${slug}`,
    displayName: curatedMeta?.displayName ?? `@${slug}`,
    bio:
      curatedMeta?.bio ??
      "Featured Android customization artist sharing 4K themes, icon packs, and wallpapers.",
    location: curatedMeta?.location ?? "Worldwide",
    verified: curatedMeta?.verified ?? false,
    accent: curatedMeta?.accent ?? "from-violet-500 to-fuchsia-600",
    wallpapers: curatedItems,
  };

  const totalDownloads =
    profile.wallpapers.reduce((sum, item) => sum + item.downloadsCount, 0) +
    creatorThemes.reduce((sum, item) => sum + item.downloadsCount, 0) +
    creatorIcons.reduce((sum, item) => sum + item.downloadsCount, 0);
  const totalLikes =
    profile.wallpapers.reduce((sum, item) => sum + item.likesCount, 0) +
    creatorThemes.reduce((sum, item) => sum + item.likesCount, 0) +
    creatorIcons.reduce((sum, item) => sum + item.likesCount, 0);
  const avatarInitial =
    profile.displayName.replace(/^@/, "").slice(0, 1).toUpperCase() || "V";

  return (
    <div className="v-exp-root flex min-h-screen">
      <ExploreSidebar activeNav="Creators" />

      <div className="flex min-w-0 flex-1 flex-col">
        <ExploreTopBar viewer={viewer} activeNav="Creators" />

        <main className="mx-auto w-full max-w-[1380px] flex-1 px-4 pb-16 pt-5 sm:px-7">
          <nav
            aria-label="Breadcrumb"
            className="mb-4 flex items-center gap-1.5 text-xs text-slate-400"
          >
            <Link
              href="/explore"
              className="v-exp-breadcrumb-link transition hover:text-white"
            >
              Explore
            </Link>
            <ChevronRight size={13} aria-hidden="true" />
            <Link
              href="/wallpapers"
              className="v-exp-breadcrumb-link transition hover:text-white"
            >
              Wallpapers
            </Link>
            <ChevronRight size={13} aria-hidden="true" />
            <span className="v-exp-breadcrumb-current font-semibold text-white">
              {profile.handle}
            </span>
          </nav>

          {/* Creator Profile Header Card */}
          <section className="v-exp-card v-exp-rise mb-7 rounded-[24px] p-6 sm:p-8">
            <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
              <div className="flex items-start gap-4">
                <span
                  className={`grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-gradient-to-br text-2xl font-extrabold text-white shadow-[0_12px_30px_rgba(139,92,246,0.35)] ${profile.accent}`}
                >
                  {avatarInitial}
                </span>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-2xl font-bold text-white sm:text-3xl">
                      {profile.displayName}
                    </h1>
                    {profile.verified && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-cyan-400/35 bg-cyan-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-cyan-300">
                        <BadgeCheck size={13} aria-hidden="true" />
                        Verified Creator
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-sm font-medium text-[#c084fc]">
                    {profile.handle}
                  </p>
                  <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300/85">
                    {profile.bio}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-400">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin size={13} className="text-purple-400" aria-hidden="true" />
                      {profile.location}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Wallpaper size={13} className="text-cyan-400" aria-hidden="true" />
                      {profile.wallpapers.length}{" "}
                      {profile.wallpapers.length === 1 ? "wallpaper" : "wallpapers"}
                    </span>
                    {creatorThemes.length > 0 && (
                      <span className="inline-flex items-center gap-1.5">
                        <Layers size={13} className="text-fuchsia-400" aria-hidden="true" />
                        {creatorThemes.length}{" "}
                        {creatorThemes.length === 1 ? "theme" : "themes"}
                      </span>
                    )}
                    {creatorIcons.length > 0 && (
                      <span className="inline-flex items-center gap-1.5">
                        <LayoutGrid size={13} className="text-sky-400" aria-hidden="true" />
                        {creatorIcons.length}{" "}
                        {creatorIcons.length === 1 ? "icon pack" : "icon packs"}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1.5">
                      <ArrowDownToLine size={13} className="text-emerald-400" aria-hidden="true" />
                      {formatCompactCount(totalDownloads)} downloads
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Heart size={13} className="text-pink-400" aria-hidden="true" />
                      {formatCompactCount(totalLikes)} likes
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-center">
                <Link
                  href="/icons"
                  className="v-exp-flash-btn inline-flex shrink-0 items-center gap-2 rounded-full border border-sky-400/35 bg-sky-600/25 px-4 py-2 text-xs font-semibold text-white transition hover:bg-sky-600/40"
                >
                  <LayoutGrid size={14} aria-hidden="true" />
                  Browse Icons
                </Link>
                <Link
                  href="/themes"
                  className="v-exp-flash-btn inline-flex shrink-0 items-center gap-2 rounded-full border border-fuchsia-400/35 bg-fuchsia-600/25 px-4 py-2 text-xs font-semibold text-white transition hover:bg-fuchsia-600/40"
                >
                  <Layers size={14} aria-hidden="true" />
                  Browse Themes
                </Link>
                <Link
                  href="/wallpapers"
                  className="v-exp-flash-btn inline-flex shrink-0 items-center gap-2 rounded-full border border-purple-400/35 bg-purple-600/25 px-4 py-2 text-xs font-semibold text-white transition hover:bg-purple-600/40"
                >
                  <ArrowLeft size={14} aria-hidden="true" />
                  Back to Wallpapers
                </Link>
              </div>
            </div>
          </section>

          {creatorThemes.length > 0 && (
            <section aria-label="Creator Themes" className="mb-8">
              <h2 className="mb-4 inline-flex items-center gap-2 text-base font-bold text-white">
                <Layers size={16} className="text-[#c084fc]" aria-hidden="true" />
                <span>Themes by {profile.handle}</span>
              </h2>

              <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                {creatorThemes.map((theme) => (
                  <Link
                    key={theme.id}
                    href="/themes"
                    className="v-exp-card group relative flex aspect-[9/14.5] flex-col overflow-hidden rounded-[18px]"
                  >
                    <Image
                      src={theme.imageSrc}
                      alt={theme.title}
                      fill
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 220px"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="relative z-10 flex items-center justify-between gap-1.5 p-2.5">
                      {theme.isPremium ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-purple-300/35 bg-[#3c1568]/90 px-2 py-0.5 text-[10px] font-semibold text-purple-100 backdrop-blur-md">
                          <Crown size={10} className="text-amber-400" aria-hidden="true" />
                          <span>Premium</span>
                        </span>
                      ) : (
                        <span className="rounded-full border border-teal-300/30 bg-[#0d9488]/90 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur-md">
                          Free
                        </span>
                      )}
                      <span className="rounded-full bg-black/55 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur-md">
                        {theme.androidVersion}
                      </span>
                    </div>

                    <div className="relative z-10 mt-auto border-t border-white/10 bg-[#060919]/85 px-2.5 py-2 backdrop-blur-md">
                      <p className="v-exp-overlay-text truncate text-[12px] font-semibold text-white">
                        {theme.title}
                      </p>
                      <p className="v-exp-overlay-text truncate text-[10px] text-slate-300">
                        {theme.subtitle}
                      </p>
                      <div className="mt-1 flex items-center justify-between text-[10.5px] text-slate-300">
                        <span className="inline-flex items-center gap-1">
                          <Heart size={12} className="text-[#ec4899]" aria-hidden="true" />
                          {formatCompactCount(theme.likesCount)}
                        </span>
                        <span className="inline-flex items-center gap-1 font-semibold">
                          {theme.isPremium && (
                            <span className="text-amber-400">₹{theme.priceInr}</span>
                          )}
                          <ArrowDownToLine size={11} aria-hidden="true" />
                          <span>{formatCompactCount(theme.downloadsCount)}</span>
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {creatorIcons.length > 0 && (
            <section aria-label="Creator Icons" className="mb-8">
              <h2 className="mb-4 inline-flex items-center gap-2 text-base font-bold text-white">
                <LayoutGrid size={16} className="text-[#e879f9]" aria-hidden="true" />
                <span>Icon Packs by {profile.handle}</span>
              </h2>

              <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                {creatorIcons.map((pack) => (
                  <Link
                    key={pack.id}
                    href="/icons"
                    className="v-exp-card group relative flex aspect-[9/14.5] flex-col overflow-hidden rounded-[18px]"
                  >
                    <Image
                      src={pack.imageSrc}
                      alt={pack.title}
                      fill
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 220px"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="relative z-10 flex items-center justify-between gap-1.5 p-2.5">
                      {pack.isPremium ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-purple-300/35 bg-[#3c1568]/90 px-2 py-0.5 text-[10px] font-semibold text-purple-100 backdrop-blur-md">
                          <Crown size={10} className="text-amber-400" aria-hidden="true" />
                          <span>Premium</span>
                        </span>
                      ) : (
                        <span className="rounded-full border border-teal-300/30 bg-[#0d9488]/90 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur-md">
                          Free
                        </span>
                      )}
                      <span className="rounded-full bg-black/55 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur-md">
                        {pack.shape}
                      </span>
                    </div>

                    <div className="relative z-10 mt-auto border-t border-white/10 bg-[#060919]/85 px-2.5 py-2 backdrop-blur-md">
                      <p className="v-exp-overlay-text truncate text-[12px] font-semibold text-white">
                        {pack.title}
                      </p>
                      <p className="v-exp-overlay-text truncate text-[10px] text-slate-300">
                        {pack.subtitle}
                      </p>
                      <div className="mt-1 flex items-center justify-between text-[10.5px] text-slate-300">
                        <span className="inline-flex items-center gap-1">
                          <Heart size={12} className="text-[#ec4899]" aria-hidden="true" />
                          {formatCompactCount(pack.likesCount)}
                        </span>
                        <span className="inline-flex items-center gap-1 font-semibold">
                          {pack.isPremium && (
                            <span className="text-amber-400">₹{pack.priceInr}</span>
                          )}
                          <ArrowDownToLine size={11} aria-hidden="true" />
                          <span>{formatCompactCount(pack.downloadsCount)}</span>
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {(profile.wallpapers.length > 0 ||
            (creatorThemes.length === 0 && creatorIcons.length === 0)) && (
            <section aria-label="Creator Wallpapers">
              <h2 className="mb-4 inline-flex items-center gap-2 text-base font-bold text-white">
                <Sparkles size={16} className="text-[#c084fc]" aria-hidden="true" />
                <span>Wallpapers by {profile.handle}</span>
              </h2>

              {profile.wallpapers.length === 0 ? (
                <div className="v-exp-card rounded-2xl p-8 text-center text-sm text-slate-400">
                  No published wallpapers from this creator yet.
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                  {profile.wallpapers.map((item) => (
                    <Link
                      key={item.id}
                      href={item.isLiveDb ? `/wallpapers/${item.id}` : "/wallpapers"}
                      className="v-exp-card group relative flex aspect-[9/14.5] flex-col overflow-hidden rounded-[18px]"
                    >
                      <Image
                        src={item.imageSrc}
                        alt={item.title}
                        fill
                        unoptimized={item.isLiveDb}
                        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 220px"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />

                      <div className="relative z-10 flex items-center justify-between gap-1.5 p-2.5">
                        {item.isPremium ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-purple-300/35 bg-[#3c1568]/90 px-2 py-0.5 text-[10px] font-semibold text-purple-100 backdrop-blur-md">
                            <Crown size={10} className="text-amber-400" aria-hidden="true" />
                            <span>Premium</span>
                          </span>
                        ) : (
                          <span className="rounded-full border border-teal-300/30 bg-[#0d9488]/90 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur-md">
                            Free
                          </span>
                        )}
                        <span className="rounded-full bg-black/55 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur-md">
                          {item.tag}
                        </span>
                      </div>

                      <div className="relative z-10 mt-auto border-t border-white/10 bg-[#060919]/85 px-2.5 py-2 backdrop-blur-md">
                        <p className="v-exp-overlay-text truncate text-[12px] font-semibold text-white">
                          {item.title}
                        </p>
                        <div className="mt-1 flex items-center justify-between text-[10.5px] text-slate-300">
                          <span className="inline-flex items-center gap-1">
                            <Heart size={12} className="text-[#ec4899]" aria-hidden="true" />
                            {formatCompactCount(item.likesCount)}
                          </span>
                          <span className="inline-flex items-center gap-1 font-semibold">
                            <span className={item.isPremium ? "text-amber-400" : "text-emerald-400"}>
                              ₹{item.priceInr}
                            </span>
                            <span>·</span>
                            <ArrowDownToLine size={11} aria-hidden="true" />
                            <span>{formatCompactCount(item.downloadsCount)}</span>
                          </span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          )}
        </main>
      </div>
    </div>
  );
}

import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, BadgeCheck, Download, Eye, Heart } from "lucide-react";
import { notFound } from "next/navigation";
import { isValidUuid } from "@vignify/shared";
import { createClient } from "@vignify/supabase/server";
import { WallpaperDetailActions } from "@/components/WallpaperDetailActions";
import { WebFooter, WebHeader } from "@/components/WebShell";

type WallpaperPageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({
  params,
}: WallpaperPageProps): Promise<Metadata> {
  const { id } = await params;
  if (!isValidUuid(id)) {
    return { title: "Wallpaper not found | Vignify" };
  }

  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ||
    !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim()
  ) {
    return { title: "Wallpaper | Vignify" };
  }

  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("wallpapers")
      .select("id,title,description")
      .eq("id", id)
      .eq("status", "published")
      .is("deleted_at", null)
      .maybeSingle();

    if (!data) {
      return { title: "Wallpaper not found | Vignify" };
    }

    const description =
      data.description || "A community wallpaper shared on Vignify.";

    return {
      title: `${data.title} | Vignify`,
      description,
      openGraph: {
        title: `${data.title} | Vignify`,
        description,
        images: [`/api/wallpapers/${data.id}/image`],
      },
    };
  } catch {
    return { title: "Wallpaper | Vignify" };
  }
}

function UnavailablePage({ message }: { message: string }) {
  return (
    <main className="relative isolate min-h-screen overflow-hidden">
      <header className="border-b border-white/10">
        <div className="container-vignify flex min-h-18 items-center justify-between">
          <Link href="/" className="text-xl font-bold tracking-tight">
            Vignify
          </Link>
          <Link href="/#wallpapers" className="vignify-interactive">
            All wallpapers
          </Link>
        </div>
      </header>
      <section className="container-vignify py-20">
        <p role="alert" className="text-sm text-white/65">
          {message}
        </p>
      </section>
    </main>
  );
}

export default async function WallpaperPage({ params }: WallpaperPageProps) {
  const { id } = await params;

  if (!isValidUuid(id)) {
    notFound();
  }

  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ||
    !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim()
  ) {
    return (
      <UnavailablePage message="Wallpaper details are unavailable because Supabase is not configured." />
    );
  }

  const supabase = await createClient();
  const [
    {
      data: { user },
    },
    wallpaperResult,
  ] = await Promise.all([
    supabase.auth.getUser(),
    supabase
      .from("wallpapers")
      .select(
        "id,title,description,creator_id,style,resolution,downloads_count,views_count,likes_count,created_at",
      )
      .eq("id", id)
      .eq("status", "published")
      .is("deleted_at", null)
      .maybeSingle(),
  ]);

  let wallpaper = wallpaperResult.data as {
    id: string;
    title: string;
    description: string;
    creator_id: string;
    style: string | null;
    resolution: string | null;
    downloads_count: number;
    views_count: number;
    likes_count: number;
    created_at: string;
  } | null;

  let queryError = wallpaperResult.error;

  // Fallback for environments before Phase 2 columns migration.
  if (queryError && queryError.message.includes("column")) {
    const fallback = await supabase
      .from("wallpapers")
      .select("id,title,description,creator_id,created_at")
      .eq("id", id)
      .eq("status", "published")
      .is("deleted_at", null)
      .maybeSingle();

    queryError = fallback.error;
    wallpaper = fallback.data
      ? {
          ...fallback.data,
          description: fallback.data.description ?? "",
          style: null,
          resolution: null,
          downloads_count: 0,
          views_count: 0,
          likes_count: 0,
        }
      : null;
  }

  if (queryError) {
    console.error("Unable to load public wallpaper details:", queryError.message);
    return (
      <UnavailablePage message="We couldn't load this wallpaper. Please try again later." />
    );
  }

  if (!wallpaper) {
    notFound();
  }

  let creatorName = "Community creator";
  let creatorVerified = false;
  let initialFavorited = false;
  let userCollections: { id: string; title: string }[] = [];

  try {
    const profilePromise = supabase
      .from("profiles")
      .select("display_name,username,is_verified_creator")
      .eq("id", wallpaper.creator_id)
      .maybeSingle();

    const favPromise = user
      ? supabase
          .from("favorites")
          .select("id")
          .eq("user_id", user.id)
          .eq("wallpaper_id", wallpaper.id)
          .maybeSingle()
      : null;

    const colPromise = user
      ? supabase
          .from("collections")
          .select("id,title")
          .eq("owner_id", user.id)
          .order("updated_at", { ascending: false })
          .limit(20)
      : null;

    const [profileRes, favRes, colRes] = await Promise.all([
      profilePromise,
      favPromise,
      colPromise,
    ]);

    if (!profileRes.error && profileRes.data) {
      creatorName =
        profileRes.data.display_name ||
        (profileRes.data.username ? `@${profileRes.data.username}` : creatorName);
      creatorVerified = profileRes.data.is_verified_creator;
    }

    if (favRes && !favRes.error && favRes.data) {
      initialFavorited = true;
    }

    if (colRes && !colRes.error && colRes.data) {
      userCollections = colRes.data;
    }
  } catch {
    // Gracefully ignore if Phase 2 tables are not yet applied.
  }

  const imageUrl = `/api/wallpapers/${wallpaper.id}/image`;
  const downloadUrl = `/api/wallpapers/${wallpaper.id}/image?download=1`;

  return (
    <div className="landing-page flex min-h-screen flex-col">
      <div className="landing-ambient" aria-hidden="true">
        <span className="landing-ambient__glow landing-ambient__glow--one" />
        <span className="landing-ambient__glow landing-ambient__glow--two" />
        <span className="landing-ambient__stars" />
      </div>

      <WebHeader active="wallpapers" showMarketplaceBadge />

      <main className="container-vignify relative z-10 flex-1 py-10 sm:py-14">
        <Link
          href="/explore"
          className="vignify-interactive mb-6 inline-flex"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Back to wallpapers
        </Link>

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(300px,0.9fr)] lg:items-center">
          <div className="relative min-h-[55vh] overflow-hidden rounded-3xl border border-indigo-400/25 bg-[#071329] sm:min-h-[70vh]">
            <Image
              src={imageUrl}
              alt={wallpaper.title}
              fill
              unoptimized
              sizes="(max-width: 1024px) 100vw, 58vw"
              className="object-contain"
            />
          </div>

          <div className="surface-card p-6 sm:p-8">
            <p className="mb-3 text-xs font-semibold tracking-[0.22em] text-[#00d9ff] uppercase">
              COMMUNITY WALLPAPER
            </p>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              {wallpaper.title}
            </h1>

            <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-white/65">
              by <strong className="text-white">{creatorName}</strong>
              {creatorVerified && (
                <BadgeCheck size={14} className="text-[#00d9ff]" aria-label="Verified creator" />
              )}
            </p>

            <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-white/55">
              {wallpaper.description || "A wallpaper shared with the Vignify community."}
            </p>

            <div className="mt-6 grid grid-cols-3 gap-2 rounded-xl border border-white/10 bg-black/25 p-3 text-center text-xs">
              <div>
                <p className="inline-flex items-center gap-1 text-white/45">
                  <Eye size={13} aria-hidden="true" /> Views
                </p>
                <p className="mt-1 font-semibold text-white">
                  {wallpaper.views_count.toLocaleString("en-IN")}
                </p>
              </div>
              <div>
                <p className="inline-flex items-center gap-1 text-white/45">
                  <Download size={13} aria-hidden="true" /> Downloads
                </p>
                <p className="mt-1 font-semibold text-white">
                  {wallpaper.downloads_count.toLocaleString("en-IN")}
                </p>
              </div>
              <div>
                <p className="inline-flex items-center gap-1 text-white/45">
                  <Heart size={13} aria-hidden="true" /> Likes
                </p>
                <p className="mt-1 font-semibold text-white">
                  {wallpaper.likes_count.toLocaleString("en-IN")}
                </p>
              </div>
            </div>

            {(wallpaper.style || wallpaper.resolution) && (
              <div className="mt-4 flex flex-wrap gap-2 text-xs text-white/60">
                {wallpaper.style && (
                  <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1">
                    Style: {wallpaper.style}
                  </span>
                )}
                {wallpaper.resolution && (
                  <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1">
                    {wallpaper.resolution}
                  </span>
                )}
              </div>
            )}

            <a
              href={downloadUrl}
              download
              className="vignify-interactive vignify-button-primary mt-6 w-full justify-center"
            >
              <Download size={17} aria-hidden="true" />
              Download wallpaper
            </a>

            <WallpaperDetailActions
              wallpaperId={wallpaper.id}
              initialFavorited={initialFavorited}
              initialLikesCount={wallpaper.likes_count}
              isSignedIn={Boolean(user)}
              collections={userCollections}
            />

            <p className="mt-4 text-center text-xs text-white/40">
              Free download — no account required.
            </p>
          </div>
        </div>
      </main>

      <WebFooter />
    </div>
  );
}

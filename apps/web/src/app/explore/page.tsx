import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@vignify/supabase/server";
import { VignifyLogo } from "@vignify/ui";
import {
  ArrowRight,
  Compass,
  Crown,
  Home,
  Image as ImageIcon,
  Layers,
  LayoutGrid,
  MessageSquare,
  Music2,
  Palette,
  PlayCircle,
  SlidersHorizontal,
  Users,
} from "lucide-react";
import { getPublishedWallpapers } from "@/lib/public-wallpapers";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { ExploreMobileNav, ExploreShowcase, ExploreTopActions } from "./explore-client";

export const metadata: Metadata = {
  title: "Explore | Vignify",
  description:
    "Explore published wallpapers, themes, icon packs, widgets, and Android home-screen setups on Vignify.",
};

export default async function ExplorePage() {
  const wallpapersPromise = getPublishedWallpapers("", {
    limit: 8,
    page: 1,
    sort: "trending",
  });

  if (
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() &&
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim()
  ) {
    const supabase = await createClient();
    const [
      {
        data: { user },
        error,
      },
      result,
    ] = await Promise.all([supabase.auth.getUser(), wallpapersPromise]);
    if (error || !user) {
      redirect("/?auth=login");
    }
    return renderExploreView(result);
  }

  const result = await wallpapersPromise;
  return renderExploreView(result);
}

function renderExploreView(
  result: Awaited<ReturnType<typeof getPublishedWallpapers>>,
) {
  return (
    <div className="landing-page flex min-h-screen flex-col">
      <div className="landing-ambient" aria-hidden="true">
        <span className="landing-ambient__glow landing-ambient__glow--one" />
        <span className="landing-ambient__glow landing-ambient__glow--two" />
        <span className="landing-ambient__stars" />
      </div>

      <div className="flex w-full flex-1 gap-4 py-5 pl-2 pr-4 sm:pr-6 lg:pr-8">
        {/* Left Sidebar — collapsed by default (V + icons), expands on mouse hover */}
        <aside className="group hidden w-16 shrink-0 flex-col gap-3 overflow-hidden transition-all duration-300 hover:w-60 lg:flex">
          <div>
            <Link
              href="/"
              className="mb-4 flex items-center gap-2.5 px-2.5 py-1 text-lg font-extrabold tracking-tight text-white"
              aria-label="Vignify home"
            >
              <VignifyLogo size={28} className="shrink-0" ariaLabel="Vignify mark" />
              <span className="opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                Vignify
              </span>
            </Link>

            <nav className="flex flex-col gap-1" aria-label="Explore sidebar">
              {[
                { label: "Home", href: "/", Icon: Home, active: false },
                { label: "Explore", href: "/explore", Icon: Compass, active: true },
                { label: "Wallpapers", href: "/explore/wallpapers", Icon: ImageIcon, active: false },
                { label: "Themes", href: "/explore/themes", Icon: Palette, active: false },
                { label: "Icons", href: "/explore/icon-packs", Icon: LayoutGrid, active: false },
                { label: "Ringtones", href: "/explore/ringtones", Icon: Music2, active: false },
                { label: "Widgets", href: "/explore/widgets", Icon: Layers, active: false },
                { label: "Live Wallpapers", href: "/explore/live-wallpapers", Icon: PlayCircle, active: false },
                { label: "Controls", href: "/explore/setups", Icon: SlidersHorizontal, active: false },
              ].map(({ label, href, Icon, active }) => (
                <Link
                  key={label}
                  href={href}
                  title={label}
                  className={`flex items-center gap-3 whitespace-nowrap rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                    active
                      ? "bg-gradient-to-r from-[#852bff] to-[#ed16e9] text-white shadow-[0_6px_20px_rgba(133,43,255,0.35)]"
                      : "text-slate-300/80 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <Icon size={17} className="shrink-0" aria-hidden="true" />
                  <span className="opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                    {label}
                  </span>
                </Link>
              ))}

              <div className="my-2 border-t border-white/10" role="separator" />

              {[
                { label: "Creators", href: "/creator", Icon: Users },
                { label: "Community", href: "/about", Icon: MessageSquare },
              ].map(({ label, href, Icon }) => (
                <Link
                  key={label}
                  href={href}
                  title={label}
                  className="flex items-center gap-3 whitespace-nowrap rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-300/80 transition hover:bg-white/5 hover:text-white"
                >
                  <Icon size={17} className="shrink-0" aria-hidden="true" />
                  <span className="opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                    {label}
                  </span>
                </Link>
              ))}
            </nav>
          </div>

          <div
            className="relative overflow-hidden rounded-2xl border border-indigo-400/25 bg-[#120d31] p-3 transition-all duration-300 group-hover:p-4"
            style={{
              backgroundImage:
                "linear-gradient(180deg, rgba(23, 18, 59, 0.92) 0%, rgba(11, 16, 38, 0.72) 60%, rgba(133, 43, 255, 0.35) 100%), url('/images/landing/category-wallpapers.png')",
              backgroundSize: "cover",
              backgroundPosition: "bottom center",
            }}
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-amber-400/15 text-amber-300">
              <Crown size={17} aria-hidden="true" />
            </span>
            <div className="mt-2 hidden group-hover:block">
              <h2 className="text-sm font-bold text-white">Become a Creator</h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-200/85">
                Upload your creations, grow your audience and earn.
              </p>
              <Link
                href="/creator/upload"
                className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#852bff] to-[#ed16e9] px-3 py-2 text-xs font-semibold text-white shadow-[0_6px_18px_rgba(133,43,255,0.45)] transition hover:brightness-110"
              >
                Start Creating <ArrowRight size={13} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </aside>

        <main className="relative z-10 min-w-0 flex-1">
          <div className="mb-5 flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <ExploreMobileNav />
              <div>
                <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                  Explore
                </h1>
                <p className="mt-1 text-sm text-slate-300/75">
                  Discover the best Android customizations for your device.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <ThemeSwitcher compact />
              <ExploreTopActions />
            </div>
          </div>

          <ExploreShowcase
            trendingWallpapers={
              result.status === "ready"
                ? result.wallpapers.slice(0, 4).map((w) => ({
                    id: w.id,
                    title: w.title,
                    style: w.style,
                    downloadsCount: w.downloads_count,
                  }))
                : []
            }
          />
        </main>
      </div>
    </div>
  );
}

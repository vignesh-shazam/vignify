import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ChevronRight, Sparkles, Wallpaper } from "lucide-react";
import { getOptionalExploreViewer } from "@/lib/explore-viewer";
import { ExploreSidebar, ExploreTopBar } from "../explore-client";
import "../explore.css";

const categoryMap = {
  wallpapers: {
    name: "Wallpapers",
    navLabel: "Wallpapers",
    description:
      "Discover stunning wallpapers in 4K, HD and more for your Android device.",
  },
  themes: {
    name: "Themes",
    navLabel: "Themes",
    description:
      "Give your Android a brand new look with beautiful, custom themes.",
  },
  "icon-packs": {
    name: "Icons",
    navLabel: "Icons",
    description:
      "Explore crafted adaptive and minimal icon packs from independent Android creators.",
  },
  icons: {
    name: "Icons",
    navLabel: "Icons",
    description:
      "Explore crafted adaptive and minimal icon packs from independent Android creators.",
  },
  ringtones: {
    name: "Ringtones",
    navLabel: "Ringtones",
    description:
      "Crisp ambient chimes, synth loops, and signature ringtones for notifications and calls.",
  },
  widgets: {
    name: "Widgets",
    navLabel: "Widgets",
    description:
      "Useful, stylish clock, weather, and telemetry widgets for KWGT and modern launchers.",
  },
  "live-wallpapers": {
    name: "Live Wallpapers",
    navLabel: "Live Wallpapers",
    description:
      "Fluid motion loops and AMOLED-tuned animated backdrops for Android devices.",
  },
  setups: {
    name: "Controls & Setups",
    navLabel: "Controls",
    description:
      "Quick-settings controls and complete curated home screen setups ready to apply.",
  },
  controls: {
    name: "Controls & Setups",
    navLabel: "Controls",
    description:
      "Quick-settings controls and complete curated home screen setups ready to apply.",
  },
} as const;

type CategorySlug = keyof typeof categoryMap;

function getCategory(category: string) {
  if (category in categoryMap) {
    return categoryMap[category as CategorySlug];
  }
  return null;
}

type CategoryPageProps = {
  params: Promise<{ category: string }>;
  searchParams: Promise<{ page?: string | string[] }>;
};

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { category } = await params;
  const info = getCategory(category);

  if (!info) {
    notFound();
  }

  return {
    title: `${info.name} | Vignify`,
    description: info.description,
  };
}

export default async function CategoryPage({
  params,
}: CategoryPageProps) {
  const { category } = await params;

  if (category.toLowerCase() === "wallpapers") {
    redirect("/wallpapers");
  }

  if (category.toLowerCase() === "themes") {
    redirect("/themes");
  }

  const normalizedCat = category.toLowerCase();
  if (normalizedCat === "icons" || normalizedCat === "icon-packs") {
    redirect("/icons");
  }

  if (normalizedCat === "collections") {
    redirect("/collections");
  }

  if (normalizedCat === "ringtones" || normalizedCat === "ringtone") {
    redirect("/ringtones");
  }

  if (normalizedCat === "widgets" || normalizedCat === "widget") {
    redirect("/widgets");
  }

  if (
    normalizedCat === "live-wallpapers" ||
    normalizedCat === "live-wallpaper"
  ) {
    redirect("/live-wallpapers");
  }

  const categoryInfo = getCategory(category);

  if (!categoryInfo) {
    notFound();
  }

  const viewer = await getOptionalExploreViewer();

  return (
    <div className="v-exp-root flex min-h-screen">
      <ExploreSidebar activeNav={categoryInfo.navLabel} />

      <div className="flex min-w-0 flex-1 flex-col">
        <ExploreTopBar viewer={viewer} activeNav={categoryInfo.navLabel} />

        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 pb-16 pt-5 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="mb-4 flex items-center gap-1.5 text-xs font-medium text-slate-400"
          >
            <Link
              href="/explore"
              className="v-exp-breadcrumb-link transition-colors hover:text-white"
            >
              Explore
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-slate-600" />
            <span className="v-exp-breadcrumb-current font-semibold text-white">
              {categoryInfo.name}
            </span>
          </nav>

          <header className="mb-8 flex flex-wrap items-center gap-3.5">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-fuchsia-400/35 bg-gradient-to-br from-violet-600/35 to-fuchsia-600/30 text-fuchsia-300 shadow-[0_0_24px_rgba(192,38,211,0.3)]">
              <Sparkles className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-white sm:text-[34px]">
                {categoryInfo.name}
              </h1>
              <p className="mt-1 text-sm text-slate-300/80">
                {categoryInfo.description}
              </p>
            </div>
          </header>

          <section className="v-exp-card relative overflow-hidden rounded-[22px] p-8 sm:p-12">
            <div className="mx-auto max-w-xl text-center">
              <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-violet-400/30 bg-violet-500/15 text-violet-300 shadow-[0_0_28px_rgba(139,92,246,0.28)]">
                <Wallpaper className="h-7 w-7" />
              </div>
              <h2 className="text-xl font-bold text-white sm:text-2xl">
                {categoryInfo.name} Catalog Curating Soon
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-300/80">
                Creators are actively packaging verified {categoryInfo.name.toLowerCase()} for Vignify. Meanwhile, explore thousands of 4K & AMOLED wallpapers live right now.
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/wallpapers"
                  className="v-exp-flash-btn inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 via-fuchsia-500 to-pink-500 px-6 py-2.5 text-sm font-semibold text-white shadow-[0_10px_28px_rgba(192,38,211,0.38)] transition hover:brightness-110 active:scale-[0.98]"
                >
                  <Wallpaper className="h-4 w-4" />
                  Browse Wallpapers
                </Link>
                <Link
                  href="/explore"
                  className="inline-flex items-center gap-2 rounded-full border border-indigo-400/25 bg-white/5 px-5 py-2.5 text-sm font-semibold text-slate-200 transition hover:border-violet-400/45 hover:bg-white/10"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back to Explore
                </Link>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}

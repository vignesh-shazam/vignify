import Link from "next/link";
import type { Metadata } from "next";
import { createClient } from "@vignify/supabase/server";
import { WebFooter, WebHeader } from "@/components/WebShell";

export const metadata: Metadata = {
  title: "Categories | Vignify",
  description:
    "Browse Android customization categories: wallpapers, themes, icon packs, ringtones, widgets, live wallpapers, and setups.",
};

const fallbackCategories = [
  {
    slug: "wallpapers",
    name: "Wallpapers",
    description:
      "High-resolution community wallpapers for AMOLED, minimal, nature, and dark setups.",
  },
  {
    slug: "themes",
    name: "Themes",
    description:
      "Cohesive visual themes, color palettes, and system-wide Android styling.",
  },
  {
    slug: "icon-packs",
    name: "Icon Packs",
    description:
      "Curated icon packs to unify every app icon across your home screen.",
  },
  {
    slug: "ringtones",
    name: "Ringtones",
    description:
      "Crisp notification chimes, ambient alerts, and custom Android ringtones.",
  },
  {
    slug: "widgets",
    name: "Widgets",
    description:
      "Clock, weather, and utility widgets crafted to match your home screen.",
  },
  {
    slug: "live-wallpapers",
    name: "Live Wallpapers",
    description:
      "Smooth, battery-friendly animated backgrounds for your lock and home screens.",
  },
  {
    slug: "setups",
    name: "Setups",
    description:
      "Complete Android home-screen setups combining wallpapers, icons, and widgets.",
  },
] as const;

export default async function CategoriesPage() {
  let categories: { slug: string; name: string; description: string }[] = [
    ...fallbackCategories,
  ];
  let wallpaperCount: number | null = null;

  if (
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() &&
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim()
  ) {
    try {
      const supabase = await createClient();
      const [catRes, countRes] = await Promise.all([
        supabase
          .from("categories")
          .select("slug,name,description")
          .eq("is_active", true)
          .order("sort_order", { ascending: true }),
        supabase
          .from("wallpapers")
          .select("id", { count: "exact", head: true })
          .eq("status", "published")
          .is("deleted_at", null),
      ]);

      if (!catRes.error && catRes.data && catRes.data.length > 0) {
        categories = catRes.data;
      }
      if (!countRes.error && typeof countRes.count === "number") {
        wallpaperCount = countRes.count;
      }
    } catch {
      // Fall back to default category definitions if Phase 2 migration is not applied yet.
    }
  }

  return (
    <div className="landing-page flex min-h-screen flex-col">
      <div className="landing-ambient" aria-hidden="true">
        <span className="landing-ambient__glow landing-ambient__glow--one" />
        <span className="landing-ambient__glow landing-ambient__glow--two" />
        <span className="landing-ambient__stars" />
      </div>

      <WebHeader showMarketplaceBadge />

      <main className="container-vignify relative z-10 flex-1 py-10 sm:py-14">
        <Link href="/" className="vignify-interactive mb-5 inline-flex">
          ← Back to Home
        </Link>

        <p className="mb-3 text-xs font-semibold tracking-[0.22em] text-[#00d9ff] uppercase">
          BROWSE MARKETPLACE
        </p>

        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
          All <span className="text-gradient">Categories</span>
        </h1>

        <p className="mt-4 max-w-2xl text-sm leading-7 text-white/55 sm:text-base">
          Explore every Android customization category on Vignify.
        </p>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <Link
              key={category.slug}
              href={`/explore/${category.slug}`}
              className="vignify-card group flex flex-col justify-between p-6"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-lg font-semibold transition-colors group-hover:text-[#00d9ff]">
                    {category.name}
                  </h2>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                      category.slug === "wallpapers"
                        ? "border-purple-400/40 bg-purple-500/20 text-purple-200"
                        : "border-white/15 bg-white/5 text-white/60"
                    }`}
                  >
                    {category.slug === "wallpapers"
                      ? wallpaperCount !== null
                        ? `${wallpaperCount.toLocaleString("en-IN")} live`
                        : "Live now"
                      : "Coming soon"}
                  </span>
                </div>
                <p className="mt-3 text-sm leading-6 text-white/55">
                  {category.description}
                </p>
              </div>
              <span className="mt-5 text-xs font-semibold text-[#00d9ff]">
                Browse {category.name} →
              </span>
            </Link>
          ))}
        </div>
      </main>

      <WebFooter />
    </div>
  );
}

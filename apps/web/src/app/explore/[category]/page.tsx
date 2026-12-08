
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
    getPublishedWallpapers,
    type PublicWallpaperResult,
} from "@/lib/public-wallpapers";
import { WebFooter, WebHeader } from "@/components/WebShell";

const categoryMap = {
    wallpapers: {
        name: "Wallpapers",
        description: "Discover wallpapers that make your Android home screen feel like yours.",
    },
    "icon-packs": {
        name: "Icon Packs",
        description: "Give every app a consistent look with carefully curated icon packs.",
    },
    themes: {
        name: "Themes",
        description: "Find a complete visual style for your Android device.",
    },
    ringtones: {
        name: "Ringtones",
        description: "Discover custom ringtones, notification chimes, and alert sounds.",
    },
    widgets: {
        name: "Widgets",
        description: "Make your home screen useful, personal, and beautiful.",
    },
    "live-wallpapers": {
        name: "Live Wallpapers",
        description: "Explore smooth animated backgrounds crafted for modern Android screens.",
    },
    setups: {
        name: "Setups",
        description: "Explore complete Android customization inspiration.",
    },
} as const;

type CategorySlug = keyof typeof categoryMap;

type CategoryPageProps = {
    params: Promise<{ category: string }>;
    searchParams: Promise<{ page?: string | string[] }>;
};

function WallpaperResults({
    result,
    categorySlug,
}: {
    result: PublicWallpaperResult;
    categorySlug: string;
}) {
    if (result.status === "unconfigured") {
        return (
            <p className="mt-10 text-sm text-white/65" role="status">
                Wallpapers are unavailable because Supabase is not configured.
            </p>
        );
    }

    if (result.status === "error") {
        return (
            <p className="mt-10 text-sm text-white/65" role="alert">
                We couldn&apos;t load wallpapers. Please try again later.
            </p>
        );
    }

    if (result.wallpapers.length === 0) {
        return (
            <div className="surface-card mt-10 flex min-h-64 flex-col items-center justify-center px-5 py-12 text-center">
                <h2 className="text-xl font-semibold">No published wallpapers yet</h2>
                <p className="mt-2 text-sm text-white/45">
                    Approved community wallpapers will show up here.
                </p>
            </div>
        );
    }

    return (
        <>
            <div className="mb-5 mt-10 flex items-center justify-between gap-4">
                <p className="text-sm text-white/55">
                    <span className="font-semibold text-white">{result.total}</span>{" "}
                    {result.total === 1 ? "wallpaper" : "wallpapers"}
                </p>
                <Link href="/search" className="vignify-interactive">
                    Search wallpapers
                </Link>
            </div>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                {result.wallpapers.map((wallpaper) => (
                    <Link
                        key={wallpaper.id}
                        href={`/wallpapers/${wallpaper.id}`}
                        className="vignify-card group"
                    >
                        <div className="relative aspect-3/4 overflow-hidden bg-[#0b1831]">
                            <Image
                                src={`/api/wallpapers/${wallpaper.id}/image`}
                                alt={wallpaper.title}
                                fill
                                unoptimized
                                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                                className="object-cover transition-transform duration-700 group-hover:scale-105"
                            />
                        </div>
                        <div className="p-3.5 sm:p-4">
                            <h2 className="truncate text-sm font-semibold transition-colors group-hover:text-[#00d9ff]">
                                {wallpaper.title}
                            </h2>
                        </div>
                    </Link>
                ))}
            </div>
            {result.totalPages > 1 && (
                <nav className="mt-10 flex items-center justify-center gap-3" aria-label="Category pagination">
                    {result.page > 1 && (
                        <Link
                            href={`/explore/${categorySlug}?page=${result.page - 1}`}
                            className="vignify-interactive"
                        >
                            ← Previous
                        </Link>
                    )}
                    <span className="text-xs text-white/50">
                        Page {result.page} of {result.totalPages}
                    </span>
                    {result.hasMore && (
                        <Link
                            href={`/explore/${categorySlug}?page=${result.page + 1}`}
                            className="vignify-interactive"
                        >
                            Next →
                        </Link>
                    )}
                </nav>
            )}
        </>
    );
}

function getCategory(slug: string) {
    if (!Object.hasOwn(categoryMap, slug)) {
        return undefined;
    }

    return categoryMap[slug as CategorySlug];
}

export async function generateMetadata({
    params,
}: CategoryPageProps): Promise<Metadata> {
    const { category } = await params;
    const itemCategory = getCategory(category);

    if (!itemCategory) {
        return { title: "Category not found | Vignify" };
    }

    return {
        title: `${itemCategory.name} | Vignify`,
        description: itemCategory.description,
    };
}

export default async function CategoryPage({
    params,
    searchParams,
}: CategoryPageProps) {
    const { category } = await params;
    const rawPageParam = (await searchParams).page;
    const rawPage = Number(Array.isArray(rawPageParam) ? rawPageParam[0] : rawPageParam);
    const page = Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;
    const categoryInfo = getCategory(category);

    if (!categoryInfo) {
        notFound();
    }

    const wallpapers =
        category === "wallpapers"
            ? await getPublishedWallpapers(undefined, { page, limit: 24 })
            : null;

    return (
        <div className="landing-page flex min-h-screen flex-col">
            <div className="landing-ambient" aria-hidden="true">
                <span className="landing-ambient__glow landing-ambient__glow--one" />
                <span className="landing-ambient__glow landing-ambient__glow--two" />
                <span className="landing-ambient__stars" />
            </div>

            <WebHeader showMarketplaceBadge />

            <main className="container-vignify relative z-10 flex-1 py-10 sm:py-14">
                <Link
                    href="/explore"
                    className="vignify-interactive mb-5 inline-flex"
                >
                    ← Back to Explore
                </Link>

                <p className="mb-3 text-xs font-semibold tracking-[0.22em] text-[#00d9ff] uppercase">
                    EXPLORE CATEGORY
                </p>


                <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
                    {categoryInfo.name}
                    <span className="text-gradient"></span>
                </h1>

                <p className="mt-4 max-w-2xl text-sm leading-7 text-white/50 sm:text-base">
                    {categoryInfo.description}
                </p>

                {wallpapers ? (
                    <WallpaperResults result={wallpapers} categorySlug={category} />
                ) : (
                    <div className="surface-card mt-10 flex min-h-64 flex-col items-center justify-center px-5 py-12 text-center">
                        <h2 className="text-xl font-semibold">
                            {categoryInfo.name} are not available yet
                        </h2>
                        <p className="mt-2 max-w-md text-sm text-white/45">
                            Published wallpapers are available now. This category does not have a catalog yet.
                        </p>
                        <Link href="/explore/wallpapers" className="vignify-interactive vignify-button-primary mt-6">
                            Browse wallpapers
                        </Link>
                    </div>
                )}
            </main>

            <WebFooter />
        </div>
    );
}

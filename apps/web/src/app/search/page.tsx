import Image from "next/image";
import Link from "next/link";
import { getPublishedWallpapers } from "@/lib/public-wallpapers";
import { WebFooter, WebHeader } from "@/components/WebShell";

type SearchPageProps = {
  searchParams: Promise<{ q?: string | string[]; page?: string | string[] }>;
};

function firstQuery(value: string | string[] | undefined) {
  const query = Array.isArray(value) ? value[0] : value;
  return query?.trim() ?? "";
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams;
  const query = firstQuery(params.q);
  const rawPage = Number(firstQuery(params.page) || "1");
  const page = Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;
  const result = query ? await getPublishedWallpapers(query, { page, limit: 24 }) : null;

  return (
    <div className="landing-page flex min-h-screen flex-col">
      <div className="landing-ambient" aria-hidden="true">
        <span className="landing-ambient__glow landing-ambient__glow--one" />
        <span className="landing-ambient__glow landing-ambient__glow--two" />
        <span className="landing-ambient__stars" />
      </div>

      <WebHeader showMarketplaceBadge />

      <main className="container-vignify relative z-10 flex-1 py-12 sm:py-16">
        <h1 className="text-4xl font-bold">
          Search <span className="text-gradient">Wallpapers</span>
        </h1>
        <form action="/search" method="get" className="mt-8 flex max-w-xl gap-3">
          <input
            type="search"
            name="q"
            defaultValue={query}
            placeholder="Search wallpapers..."
            className="min-w-0 flex-1 rounded-full border border-indigo-400/25 bg-[#071329]/80 px-5 py-3 text-white outline-none focus:border-purple-400"
          />
          <button
            type="submit"
            className="vignify-interactive vignify-button-primary px-6"
          >
            Search
          </button>
        </form>

      {!query ? (
        <p className="mt-5 text-sm text-white/50">
          Enter a title to search published wallpapers.
        </p>
      ) : null}

      {result?.status === "unconfigured" ? (
        <p className="mt-5 text-sm text-white/65" role="status">
          Search is unavailable because Supabase is not configured.
        </p>
      ) : null}

      {result?.status === "error" ? (
        <p className="mt-5 text-sm text-white/65" role="alert">
          We couldn&apos;t search wallpapers. Please try again later.
        </p>
      ) : null}

      {result?.status === "ready" && result.wallpapers.length === 0 ? (
        <p className="mt-5 text-sm text-white/50">
          No published wallpapers match &ldquo;{query}&rdquo;.
        </p>
      ) : null}

      {result?.status === "ready" && result.wallpapers.length > 0 ? (
        <>
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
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
            <nav className="mt-10 flex items-center justify-center gap-3" aria-label="Search pagination">
              {result.page > 1 && (
                <Link
                  href={`/search?q=${encodeURIComponent(query)}&page=${result.page - 1}`}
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
                  href={`/search?q=${encodeURIComponent(query)}&page=${result.page + 1}`}
                  className="vignify-interactive"
                >
                  Next →
                </Link>
              )}
            </nav>
          )}
        </>
      ) : null}
      </main>

      <WebFooter />
    </div>
  );
}

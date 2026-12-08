import Image from "next/image";
import Link from "next/link";
import { createClient } from "@vignify/supabase/server";

type PublicWallpaper = {
  id: string;
  title: string;
};

type GalleryResult =
  | { status: "ready"; wallpapers: PublicWallpaper[] }
  | { status: "unconfigured" | "error"; wallpapers: [] };

const PAGE_SIZE = 1000;

async function getPublishedWallpapers(): Promise<GalleryResult> {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ||
    !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim()
  ) {
    return { status: "unconfigured", wallpapers: [] };
  }

  const supabase = await createClient();
  const wallpapers: PublicWallpaper[] = [];

  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await supabase
      .from("wallpapers")
      .select("id,title")
      .eq("status", "published")
      .order("created_at", { ascending: false })
      .range(from, from + PAGE_SIZE - 1);

    if (error) {
      console.error("Unable to load public wallpapers:", error.message);
      return { status: "error", wallpapers: [] };
    }

    wallpapers.push(...(data ?? []));
    if (!data || data.length < PAGE_SIZE) break;
  }

  return { status: "ready", wallpapers };
}

export async function LandingWallpaperGallery() {
  const result = await getPublishedWallpapers();

  if (result.status !== "ready") {
    return (
      <p
        className="landing-wallpaper-gallery__message"
        role={result.status === "error" ? "alert" : "status"}
      >
        {result.status === "unconfigured"
          ? "The wallpaper gallery is not configured yet."
          : "We couldn't load wallpapers. Please try again later."}
      </p>
    );
  }

  if (result.wallpapers.length === 0) {
    return (
      <p className="landing-wallpaper-gallery__message">
        No published wallpapers yet. Check back soon.
      </p>
    );
  }

  return (
    <section
      className="landing-wallpaper-grid"
      aria-label="All published wallpapers"
    >
      {result.wallpapers.map((wallpaper) => (
        <article
          className="landing-wallpaper landing-wallpaper--gallery"
          key={wallpaper.id}
        >
          <Link
            className="landing-wallpaper__link"
            href={`/wallpapers/${wallpaper.id}`}
            aria-label={`Open wallpaper: ${wallpaper.title}`}
          >
            <div className="landing-wallpaper__image">
              <Image
                src={`/api/wallpapers/${wallpaper.id}/image`}
                alt=""
                fill
                unoptimized
                sizes="(max-width: 480px) 45vw, (max-width: 980px) 30vw, 18vw"
                className="landing-wallpaper__photo"
              />
              <span className="landing-wallpaper__details">
                <strong>{wallpaper.title}</strong>
                <small>Community wallpaper</small>
              </span>
            </div>
          </Link>
        </article>
      ))}
    </section>
  );
}

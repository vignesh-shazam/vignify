import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Download } from "lucide-react";
import { notFound } from "next/navigation";
import { createClient } from "@vignify/supabase/server";

type WallpaperPageProps = {
  params: Promise<{ id: string }>;
};

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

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

  if (!UUID_PATTERN.test(id)) {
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
  const { data: wallpaper, error } = await supabase
    .from("wallpapers")
    .select("id,title,description")
    .eq("id", id)
    .eq("status", "published")
    .maybeSingle();

  if (error) {
    console.error("Unable to load public wallpaper details:", error.message);
    return (
      <UnavailablePage message="We couldn't load this wallpaper. Please try again later." />
    );
  }

  if (!wallpaper) {
    notFound();
  }

  const imageUrl = `/api/wallpapers/${wallpaper.id}/image`;

  return (
    <main className="relative isolate min-h-screen overflow-hidden">
      <div className="vignify-glow -left-40 top-40 z-[-1] h-96 w-96 bg-[#B9F56B]" />

      <header className="sticky top-0 z-30 border-b border-white/[0.07] bg-[#080b09]/90 backdrop-blur-xl">
        <div className="container-vignify flex min-h-18 items-center justify-between gap-4">
          <Link href="/" className="text-xl font-bold tracking-tight">
            Vignify
          </Link>
          <Link href="/#wallpapers" className="vignify-interactive">
            All wallpapers
          </Link>
        </div>
      </header>

      <section className="container-vignify relative z-10 py-10 sm:py-14">
        <Link
          href="/#wallpapers"
          className="vignify-interactive mb-6 inline-flex"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Back to wallpapers
        </Link>

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(300px,0.9fr)] lg:items-center">
          <div className="relative min-h-[55vh] overflow-hidden rounded-3xl border border-white/10 bg-[#151a15] sm:min-h-[70vh]">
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
            <p className="mb-3 text-xs font-semibold tracking-[0.22em] text-[#B9F56B] uppercase">
              COMMUNITY WALLPAPER
            </p>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              {wallpaper.title}
            </h1>
            <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-white/55">
              {wallpaper.description || "A wallpaper shared with the Vignify community."}
            </p>
            <a
              href={imageUrl}
              download
              className="vignify-interactive vignify-button-primary mt-8 w-full justify-center"
            >
              <Download size={17} aria-hidden="true" />
              Download wallpaper
            </a>
            <p className="mt-4 text-center text-xs text-white/40">
              Available to everyone — no account required.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}

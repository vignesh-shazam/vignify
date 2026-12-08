import Link from "next/link";
import { UploadCloud, Sparkles, ShieldCheck } from "lucide-react";
import { WebFooter, WebHeader } from "@/components/WebShell";

export default function CreatorPage() {
  return (
    <div className="landing-page flex min-h-screen flex-col">
      <div className="landing-ambient" aria-hidden="true">
        <span className="landing-ambient__glow landing-ambient__glow--one" />
        <span className="landing-ambient__glow landing-ambient__glow--two" />
        <span className="landing-ambient__stars" />
      </div>

      <WebHeader active="creators" showMarketplaceBadge />

      <main className="relative z-10 mx-auto w-full max-w-5xl flex-1 px-6 py-16">
        <p className="mb-3 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-[#00d9ff]">
          <Sparkles size={14} aria-hidden="true" />
          VIGNIFY CREATORS
        </p>
        <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
          Creator <span className="text-gradient">Studio</span>
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-slate-300/80">
          Share your wallpapers with the Vignify community, manage submissions, and
          track views, downloads, and likes from your creator profile.
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/creator/upload"
            className="vignify-interactive vignify-button-primary"
          >
            <UploadCloud size={17} aria-hidden="true" />
            Upload a wallpaper
          </Link>
          <Link href="/profile" className="vignify-interactive">
            Open Creator Profile
          </Link>
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2">
          <section className="surface-card p-6">
            <h2 className="flex items-center gap-2 text-base font-bold text-white">
              <ShieldCheck size={18} className="text-cyan-300" />
              Curated Moderation
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-300/80">
              Every submission is checked for quality and safety before going live
              on the public marketplace.
            </p>
          </section>
          <section className="surface-card p-6">
            <h2 className="flex items-center gap-2 text-base font-bold text-white">
              <Sparkles size={18} className="text-purple-300" />
              Live Creator Metrics
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-300/80">
              Track total uploads, views, downloads, and likes in real time from
              your Vignify profile.
            </p>
          </section>
        </div>
      </main>

      <WebFooter />
    </div>
  );
}

import Link from "next/link";
import type { Metadata } from "next";
import { WebFooter, WebHeader } from "@/components/WebShell";

export const metadata: Metadata = {
  title: "About | Vignify",
  description:
    "Learn about Vignify, the Android customization marketplace for curated wallpapers, themes, icon packs, and setups.",
};

export default function AboutPage() {
  return (
    <div className="landing-page flex min-h-screen flex-col">
      <div className="landing-ambient" aria-hidden="true">
        <span className="landing-ambient__glow landing-ambient__glow--one" />
        <span className="landing-ambient__glow landing-ambient__glow--two" />
        <span className="landing-ambient__stars" />
      </div>

      <WebHeader active="community" showMarketplaceBadge />

      <main className="container-vignify relative z-10 mx-auto max-w-4xl flex-1 px-6 py-16">
        <Link href="/" className="vignify-interactive mb-8 inline-flex">
          ← Back to Home
        </Link>

        <p className="mb-3 text-xs font-semibold tracking-[0.22em] text-[#00d9ff] uppercase">
          ABOUT VIGNIFY
        </p>
      <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
        Make Your Android Uniquely Yours
      </h1>
      <p className="mt-5 text-base leading-8 text-white/70">
        Vignify is a curated Android customization marketplace built for creators
        and personalization enthusiasts. From crisp 4K and AMOLED wallpapers to
        upcoming themes, icon packs, widgets, and full home-screen setups, every
        submission is reviewed before publication to ensure quality and safety.
      </p>

      <div className="mt-10 grid gap-6 sm:grid-cols-2">
        <section className="surface-card p-6">
          <h2 className="text-lg font-semibold text-white">For Android Users</h2>
          <p className="mt-2 text-sm leading-7 text-white/65">
            Browse and download community wallpapers without an account, or sign in
            to like favorites, build personal collections, and sync across Web and
            Android.
          </p>
        </section>

        <section className="surface-card p-6">
          <h2 className="text-lg font-semibold text-white">For Creators</h2>
          <p className="mt-2 text-sm leading-7 text-white/65">
            Publish original wallpapers through the Creator Studio, track views,
            downloads, and likes from your profile, and grow your audience with a
            clean, moderated showcase.
          </p>
        </section>
      </div>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/explore" className="vignify-interactive vignify-button-primary">
          Explore Marketplace
        </Link>
        <Link href="/creator" className="vignify-interactive">
          Open Creator Studio
        </Link>
      </div>
      </main>

      <WebFooter />
    </div>
  );
}

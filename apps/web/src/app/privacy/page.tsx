import Link from "next/link";
import type { Metadata } from "next";
import { WebFooter, WebHeader } from "@/components/WebShell";

export const metadata: Metadata = {
  title: "Privacy Policy | Vignify",
  description:
    "How Vignify collects, stores, and protects account, profile, and usage data.",
};

export default function PrivacyPage() {
  return (
    <div className="landing-page flex min-h-screen flex-col">
      <div className="landing-ambient" aria-hidden="true">
        <span className="landing-ambient__glow landing-ambient__glow--one" />
        <span className="landing-ambient__glow landing-ambient__glow--two" />
        <span className="landing-ambient__stars" />
      </div>

      <WebHeader showMarketplaceBadge />

      <main className="container-vignify relative z-10 mx-auto max-w-4xl flex-1 px-6 py-16">
        <Link href="/" className="vignify-interactive mb-8 inline-flex">
          ← Back to Home
        </Link>

        <p className="mb-3 text-xs font-semibold tracking-[0.22em] text-[#00d9ff] uppercase">
          LEGAL
        </p>
      <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
        Privacy Policy
      </h1>
      <p className="mt-3 text-xs text-white/45">Last updated: December 8, 2026</p>

      <div className="mt-10 space-y-6 text-sm leading-7 text-white/70">
        <section className="surface-card p-6">
          <h2 className="text-base font-semibold text-white">1. Information We Collect</h2>
          <p className="mt-2">
            When you create a Vignify account, we store your email address, account
            identifiers, and optional profile details you provide (display name,
            username, bio, location, and avatar). When you upload wallpapers or create
            collections, we store those files and metadata under your creator account.
          </p>
        </section>

        <section className="surface-card p-6">
          <h2 className="text-base font-semibold text-white">2. How We Use Information</h2>
          <p className="mt-2">
            We use your information to authenticate your session, display creator
            attribution on published content, moderate submissions, send essential
            account emails (verification and password recovery), and measure
            aggregated wallpaper views, downloads, and likes.
          </p>
        </section>

        <section className="surface-card p-6">
          <h2 className="text-base font-semibold text-white">3. Storage, Cookies &amp; Security</h2>
          <p className="mt-2">
            Authentication sessions use secure HTTP cookies managed via Supabase Auth.
            Uploaded wallpaper assets are stored in private access-controlled storage
            and served through authorized routes with Row-Level Security (RLS).
          </p>
        </section>

        <section className="surface-card p-6">
          <h2 className="text-base font-semibold text-white">4. Your Choices &amp; Deletion</h2>
          <p className="mt-2">
            You can update your profile details or delete your uploaded wallpapers at
            any time from your Profile page. To request full account deletion or data
            export, contact the Vignify support team through the Help Center.
          </p>
        </section>
      </div>
      </main>

      <WebFooter />
    </div>
  );
}

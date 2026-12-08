import Link from "next/link";
import type { Metadata } from "next";
import { WebFooter, WebHeader } from "@/components/WebShell";

export const metadata: Metadata = {
  title: "Terms of Service | Vignify",
  description:
    "Terms governing use of the Vignify marketplace, creator uploads, and community guidelines.",
};

export default function TermsPage() {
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
        Terms of Service
      </h1>
      <p className="mt-3 text-xs text-white/45">Last updated: December 8, 2026</p>

      <div className="mt-10 space-y-6 text-sm leading-7 text-white/70">
        <section className="surface-card p-6">
          <h2 className="text-base font-semibold text-white">1. Acceptance of Terms</h2>
          <p className="mt-2">
            By accessing or using Vignify across Web or Android, you agree to abide by
            these Terms of Service and all applicable laws.
          </p>
        </section>

        <section className="surface-card p-6">
          <h2 className="text-base font-semibold text-white">2. Creator Content &amp; Rights</h2>
          <p className="mt-2">
            You retain ownership of the original wallpapers and customization assets
            you upload. By submitting content to Vignify, you grant Vignify a
            non-exclusive license to host, moderate, display, and distribute your
            published items to users for personal device customization.
          </p>
        </section>

        <section className="surface-card p-6">
          <h2 className="text-base font-semibold text-white">3. Prohibited Content &amp; Moderation</h2>
          <p className="mt-2">
            You must only upload content you own or have permission to share. Malware,
            copyright-infringing material, explicit/hateful imagery, and spam are
            strictly prohibited. Vignify reserves the right to reject, unpublish, or
            remove any submission or suspend accounts violating these guidelines.
          </p>
        </section>

        <section className="surface-card p-6">
          <h2 className="text-base font-semibold text-white">4. Service Availability</h2>
          <p className="mt-2">
            Vignify is provided on an &ldquo;as-is&rdquo; basis. Features, categories,
            and creator monetization capabilities may evolve over time with advance
            notice where required.
          </p>
        </section>
      </div>
      </main>

      <WebFooter />
    </div>
  );
}

import Link from "next/link";
import type { Metadata } from "next";
import { WebFooter, WebHeader } from "@/components/WebShell";

export const metadata: Metadata = {
  title: "Help Center | Vignify",
  description:
    "Answers to common questions about Vignify accounts, wallpaper uploads, moderation review, and downloads.",
};

const faqs = [
  {
    q: "Do I need an account to download wallpapers?",
    a: "No. Published wallpapers on Vignify can be browsed and downloaded freely by anyone. Signing in unlocks likes, collections, creator uploads, and profile customization.",
  },
  {
    q: "How long does wallpaper moderation take?",
    a: "Every newly uploaded wallpaper enters the Pending Review queue so our team can verify image quality and safety. Once approved, it appears immediately on the public gallery and Explore feed.",
  },
  {
    q: "What image formats and sizes are supported?",
    a: "Creator uploads support JPEG, PNG, and WebP images up to 10 MB. We recommend high-resolution images (1920×1080 or 4K 3840×2160) with clear, descriptive titles.",
  },
  {
    q: "Why was my upload rejected?",
    a: "If a submission is rejected, the moderation reason is displayed on your card under Profile → My Uploads. You can edit metadata or delete and re-upload an updated file.",
  },
  {
    q: "How do I reset my password?",
    a: "Click Sign in on the home page, choose Forgot password, and enter your registered email address. Follow the link sent to your inbox to set a new password.",
  },
] as const;

export default function HelpPage() {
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
          SUPPORT &amp; FAQ
        </p>
      <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Help Center</h1>
      <p className="mt-4 text-base leading-7 text-white/65">
        Find answers to common questions about browsing, accounts, and creator
        submissions on Vignify.
      </p>

      <div className="mt-10 space-y-4">
        {faqs.map((item) => (
          <section key={item.q} className="surface-card p-6">
            <h2 className="text-base font-semibold text-white">{item.q}</h2>
            <p className="mt-2 text-sm leading-7 text-white/65">{item.a}</p>
          </section>
        ))}
      </div>

      <div className="mt-10 flex flex-wrap gap-4 text-sm text-white/60">
        <Link href="/privacy" className="hover:text-[#00d9ff]">
          Privacy Policy →
        </Link>
        <Link href="/terms" className="hover:text-[#00d9ff]">
          Terms of Service →
        </Link>
      </div>
      </main>

      <WebFooter />
    </div>
  );
}


import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowLeft,
  Image as ImageIcon,
  LayoutGrid,
  Layers3,
  Music,
  Search,
  Smartphone,
  UsersRound,
} from "lucide-react";
import { ThemeSwitcher } from "@/components/theme-switcher";
import VignitiLogo from "@vignify/ui/components/VignitiLogo";

export const metadata: Metadata = {
  title: "Page not found",
  description: "This page isn't here. Find your way back to Vignify.",
};

const popularSections = [
  { label: "Wallpapers", href: "/explore/wallpapers", icon: ImageIcon },
  { label: "Themes", href: "/explore/themes", icon: Layers3 },
  { label: "Icon Packs", href: "/explore/icon-packs", icon: LayoutGrid },
  { label: "Ringtones", href: "/explore/ringtones", icon: Music },
  { label: "Widgets", href: "/explore/widgets", icon: Smartphone },
  { label: "Creators", href: "/creator", icon: UsersRound },
];

export default function NotFound() {
  return (
    <main className="vignify-not-found">
      <header className="vignify-not-found__header">
        <Link href="/" className="vignify-not-found__brand" aria-label="Vignify home">
          <VignitiLogo size={30} ariaLabel="Vignify mark" />
          <span>Vignify</span>
        </Link>

        <nav className="vignify-not-found__nav" aria-label="Main navigation">
          <Link href="/explore/wallpapers">Wallpapers</Link>
          <Link href="/explore/themes">Themes</Link>
          <Link href="/explore/icon-packs">Icons</Link>
          <Link href="/explore/ringtones">Ringtones</Link>
          <Link href="/explore/widgets">Widgets</Link>
          <Link href="/creator">Creators</Link>
          <Link href="/about">Community</Link>
        </nav>

        <div className="vignify-not-found__actions">
          <form action="/search" method="get" className="vignify-not-found__search">
            <input
              type="search"
              name="q"
              placeholder="Search wallpapers, themes, icons..."
              aria-label="Search wallpapers and themes"
            />
            <button type="submit" aria-label="Search">
              <Search size={16} aria-hidden="true" />
            </button>
          </form>
          <ThemeSwitcher compact />
          <Link className="vignify-not-found__signin" href="/?auth=login">
            Sign in
          </Link>
          <Link className="vignify-not-found__signup" href="/?auth=signup">
            Sign up
          </Link>
        </div>
      </header>

      <div className="vignify-not-found__main">
        <div className="vignify-not-found__scene" aria-hidden="true">
          <div className="vignify-not-found__planet" />
          <div className="vignify-not-found__mountains" />
          <div className="vignify-not-found__illustration">
            <Image
              src="/images/landing/not-found-illustration.png"
              alt=""
              fill
              priority
              sizes="(max-width: 640px) 100vw, 760px"
            />
          </div>
          <div className="vignify-not-found__astronaut">
            <Image
              src="/images/landing/not-found-astronaut.png"
              alt=""
              fill
              sizes="(max-width: 640px) 42vw, 260px"
            />
          </div>
        </div>

        <section className="vignify-not-found__message" aria-labelledby="not-found-title">
          <p className="vignify-not-found__eyebrow">Error 404</p>
          <h1 id="not-found-title">
            Lost your <span>way?</span>
          </h1>
          <p className="vignify-not-found__description">
            This page is not here yet. Let us get you back to
            <br className="vignify-not-found__desktop-break" /> discovering something uniquely yours.
          </p>
          <Link href="/" className="vignify-not-found__back">
            <ArrowLeft size={17} aria-hidden="true" />
            Back to Vignify
          </Link>
        </section>

        <section className="vignify-not-found__explore">
          <div className="vignify-not-found__explore-title">
            <span />
            <p>Or explore popular sections</p>
            <span />
          </div>
          <nav className="vignify-not-found__sections" aria-label="Popular sections">
            {popularSections.map(({ label, href, icon: Icon }) => (
              <Link href={href} key={label} className="vignify-not-found__section">
                <Icon size={25} aria-hidden="true" />
                <span>{label}</span>
              </Link>
            ))}
          </nav>
        </section>
      </div>
    </main>
  );
}

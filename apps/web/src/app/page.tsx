import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import {
  ArrowRight,
  Camera,
  Crown,
  Download,
  Gem,
  Layers,
  Layers3,
  LayoutGrid,
  MessageCircle,
  Music2,
  Palette,
  Play,
  PlayCircle,
  RefreshCw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Star,
  Users,
  UsersRound,
  Zap,
} from "lucide-react";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { LandingWallpaperGallery } from "@/components/landing-wallpaper-gallery";
import {
  LandingAuthActions,
  LandingAuthButton,
  LandingAuthProvider,
} from "@/components/landing-auth";
import { VignifyLogo } from "@vignify/ui";

const categories: {
  name: string;
  count: string;
  href: string;
  image: string;
}[] = [
  {
    name: "Wallpapers",
    count: "10,000+",
    href: "/explore/wallpapers",
    image: "/images/landing/category-wallpapers.png",
  },
  {
    name: "Themes",
    count: "200+",
    href: "/explore/themes",
    image: "/images/landing/category-themes.png",
  },
  {
    name: "Icon Packs",
    count: "1,000+",
    href: "/explore/icon-packs",
    image: "/images/landing/category-icons.png",
  },
  {
    name: "Ringtones",
    count: "500+",
    href: "/explore/ringtones",
    image: "/images/landing/category-ringtones.png",
  },
  {
    name: "Widgets",
    count: "300+",
    href: "/explore/widgets",
    image: "/images/landing/category-widgets.png",
  },
  {
    name: "Live Wallpapers",
    count: "150+",
    href: "/explore/live-wallpapers",
    image: "/images/landing/category-live-wallpapers.png",
  },
];

const heroCategoryStrip = [
  { name: "Wallpapers", sub: "Stunning 4K & HD", href: "/explore/wallpapers", Icon: Zap },
  { name: "Themes", sub: "Complete UI themes", href: "/explore/themes", Icon: Palette },
  { name: "Icons", sub: "Unique icon packs", href: "/explore/icon-packs", Icon: LayoutGrid },
  { name: "Ringtones", sub: "Custom ringtones", href: "/explore/ringtones", Icon: Music2 },
  { name: "Widgets", sub: "Useful & stylish", href: "/explore/widgets", Icon: Layers },
  { name: "Live Wallpapers", sub: "Dynamic & animated", href: "/explore/live-wallpapers", Icon: PlayCircle },
  { name: "Controls", sub: "Personalize your system", href: "/explore/setups", Icon: SlidersHorizontal },
] as const;

const featuredCollections = [
  { name: "Nature Vibes", count: "120+ items", href: "/explore/wallpapers", image: "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=600&q=85" },
  { name: "Dark Setups", count: "85+ items", href: "/explore/setups", image: "/images/landing/category-wallpapers.png" },
  { name: "Minimal Icons", count: "300+ items", href: "/explore/icon-packs", image: "/images/landing/category-icons.png" },
  { name: "HyperOS Style", count: "90+ items", href: "/explore/themes", image: "/images/landing/category-themes.png" },
  { name: "Anime World", count: "150+ items", href: "/explore/live-wallpapers", image: "/images/landing/category-live-wallpapers.png" },
] as const;

function Brand() {
  return (
    <Link href="/" className="landing-brand" aria-label="Vignify home">
      <VignifyLogo size={32} ariaLabel="Vignify mark" />
      <span>Vignify</span>
    </Link>
  );
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{
    auth?: string | string[];
    next?: string | string[];
  }>;
}) {
  const { auth, next } = await searchParams;
  const requestedMode = Array.isArray(auth) ? auth[0] : auth;
  const requestedNext = Array.isArray(next) ? next[0] : next;
  const nextPath =
    typeof requestedNext === "string" &&
    requestedNext.startsWith("/") &&
    !requestedNext.startsWith("//")
      ? requestedNext
      : null;
  const initialMode =
    requestedMode === "login" ||
    requestedMode === "signup" ||
    requestedMode === "forgot" ||
    requestedMode === "reset"
      ? requestedMode
      : null;

  return (
    <LandingAuthProvider initialMode={initialMode} nextPath={nextPath}>
    <main className="landing-page">
      <div className="landing-ambient" aria-hidden="true">
        <span className="landing-ambient__glow landing-ambient__glow--one" />
        <span className="landing-ambient__glow landing-ambient__glow--two" />
        <span className="landing-ambient__stars" />
      </div>

      <header className="landing-header">
        <div className="landing-container landing-header__inner">
          <Brand />

          <nav className="landing-nav" aria-label="Main navigation">
            <Link className="landing-nav__active" href="/explore/wallpapers">
              Wallpapers
            </Link>
            <Link href="/explore/themes">Themes</Link>
            <Link href="/explore/icon-packs">Icons</Link>
            <Link href="/explore/ringtones">Ringtones</Link>
            <Link href="/explore/widgets">Widgets</Link>
            <Link href="/creator">Creators</Link>
            <Link href="/about">Community</Link>
          </nav>

          <div className="landing-header__actions">
            <form action="/search" method="get" className="landing-search">
              <input
                type="search"
                name="q"
                placeholder="Search wallpapers, themes, icons..."
                aria-label="Search wallpapers and themes"
              /> <button type="submit" aria-label="Search">
                <Search size={16} aria-hidden="true" />
              </button>
            </form>
            <ThemeSwitcher compact />
            <LandingAuthActions />
          </div>
        </div>
      </header>

      <section className="landing-hero">
        <div className="landing-container landing-hero__grid">
          <div className="landing-hero__copy">
            <p className="landing-eyebrow">
              <span className="landing-eyebrow__dot" />
              Android Customization Marketplace
            </p>
            <h1>
              Make Your <span className="text-gradient">Android</span>
              <br />
              Truly <span>Yours</span>
            </h1>
            <p className="landing-hero__description">
              Discover premium wallpapers, themes, icon packs, ringtones,
              widgets, live wallpapers and more — from talented creators around
              the world.
            </p>
            <div className="landing-hero__actions">
              <Link className="landing-button" href="/explore">
                Explore Now
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
              <LandingAuthButton className="landing-button landing-button--outline">
                <Crown size={15} aria-hidden="true" />
                Become a Creator
              </LandingAuthButton>
            </div>
            <div className="landing-stats" aria-label="Vignify marketplace stats">
              <div className="vignify-hero-stat">
                <Download size={16} className="text-[#c084fc]" aria-hidden="true" />
                <div>
                  <strong>1M+</strong>
                  <span>Downloads</span>
                </div>
              </div>
              <div className="vignify-hero-stat">
                <Users size={16} className="text-[#c084fc]" aria-hidden="true" />
                <div>
                  <strong>50K+</strong>
                  <span>Creators</span>
                </div>
              </div>
              <div className="vignify-hero-stat">
                <Layers size={16} className="text-[#c084fc]" aria-hidden="true" />
                <div>
                  <strong>100K+</strong>
                  <span>Customizations</span>
                </div>
              </div>
              <div className="vignify-hero-stat">
                <Star size={16} className="text-[#facc15]" aria-hidden="true" />
                <div>
                  <strong>4.8 ★</strong>
                  <span>User Rating</span>
                </div>
              </div>
            </div>
            <div className="landing-hero__social-proof">
              <div className="landing-avatars" aria-hidden="true">
                <span>V</span>
                <span>A</span>
                <span>R</span>
                <span>M</span>
              </div>
              <p>Trusted by 100,000+ Android users</p>
            </div>
          </div>

          <div className="landing-showcase">
            <Image
              src="/images/landing/hero-phones.png"
              alt="Three Vignify Android phone previews surrounded by neon artwork"
              fill
              sizes="(max-width: 720px) 100vw, 55vw"
              className="landing-showcase__image"
              preload
            />
          </div>
        </div>
      </section>

      {/* 7-Category Strip */}
      <section className="vignify-hero-strip" aria-label="Customization categories">
        <div className="landing-container">
          <div className="vignify-hero-strip__grid">
            {heroCategoryStrip.map(({ name, sub, href, Icon }) => (
              <Link href={href} className="vignify-strip-card" key={name}>
                <span className="vignify-strip-card__icon">
                  <Icon size={20} aria-hidden="true" />
                </span>
                <strong>{name}</strong>
                <small>{sub}</small>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Collections */}
      <section className="landing-section vignify-featured-section" aria-label="Featured Collections">
        <div className="landing-container">
          <div className="landing-section__heading">
            <div className="landing-trending__title">
              <Sparkles size={20} className="text-[#ed16e9]" aria-hidden="true" />
              <span>
                <h2>Featured Collections</h2>
                <small>Handpicked collections to transform your device.</small>
              </span>
            </div>
            <Link className="landing-text-link" href="/categories">
              View All <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>

          <div className="vignify-featured-grid">
            {featuredCollections.map((col) => (
              <Link href={col.href} className="vignify-featured-card" key={col.name}>
                <div className="vignify-featured-card__media">
                  <Image
                    src={col.image}
                    alt={col.name}
                    fill
                    unoptimized
                    sizes="(max-width: 640px) 46vw, 19vw"
                    className="vignify-showcase-img"
                  />
                </div>
                <div className="vignify-featured-card__info">
                  <strong>{col.name}</strong>
                  <small>{col.count}</small>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="landing-section landing-trending" id="wallpapers">
        <div className="landing-container">
          <div className="landing-section__heading">
            <div className="landing-trending__title">
              <span>
                <h2>Trending &amp; Community Showcase</h2>
                <small>
                  Wallpapers, themes, icon packs, ringtones &amp; controls for every device
                </small>
              </span>
            </div>
          </div>

          <Suspense
            fallback={
              <p className="landing-wallpaper-gallery__message" role="status">
                Loading wallpapers...
              </p>
            }
          >
            <LandingWallpaperGallery />
          </Suspense>
        </div>
      </section>

      <section className="landing-promo">
        <div className="landing-container">
          <div className="landing-promo__card">
            <div className="landing-promo__content">
              <div className="landing-promo__brand">
                <VignifyLogo size={58} ariaLabel="Vignify mark" />
              </div>
              <div>
                <h2>Become a Creator &amp; Earn</h2>
                <p>Share your work and earn when the community downloads it.</p>
              </div>
            </div>
            <div className="landing-promo__features">
              <div>
                <span><Gem size={22} aria-hidden="true" /></span>
                <strong>High Quality</strong>
              </div>
              <div>
                <span><RefreshCw size={22} aria-hidden="true" /></span>
                <strong>Regular Updates</strong>
              </div>
              <div>
                <span><UsersRound size={22} aria-hidden="true" /></span>
                <strong>By Creators</strong>
              </div>
              <div>
                <span><ShieldCheck size={22} aria-hidden="true" /></span>
                <strong>Safe & Secure</strong>
              </div>
            </div>
            <LandingAuthButton className="landing-button landing-button--small">
              Start earning <ArrowRight size={15} aria-hidden="true" />
            </LandingAuthButton>
          </div>
        </div>
      </section>

      <section className="landing-section landing-categories" id="categories">
        <div className="landing-container">
          <div className="landing-section__heading landing-section__heading--categories">
            <div>
              <span className="landing-categories__heading-icon">
                <Layers3 size={22} aria-hidden="true" />
              </span>
              <span>
                <h2>Explore by Category</h2>
                <small>Find the perfect customization for your style</small>
              </span>
            </div>
            <Link className="landing-text-link" href="/categories">
              View All Categories <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <div className="landing-category-grid">
            {categories.map(({ name, count, href, image }) => (
              <Link href={href} className="landing-category" key={name} aria-label={`${name}, ${count}`}>
                <Image
                  src={image}
                  alt={`${name}, ${count} available`}
                  fill
                  sizes="(max-width: 600px) 45vw, 160px"
                  className="landing-category__image"
                />
                <span className="landing-visually-hidden">{name}: {count}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <footer className="landing-footer">
        <div className="landing-container">
          <div className="landing-footer__main">
            <div className="landing-footer__brand">
              <Brand />
              <p>Your Android Customization Hub</p>
            </div>
            <nav className="landing-footer__links" aria-label="Footer navigation">
              <Link href="/explore">Explore</Link>
              <Link href="/creator">Creators</Link>
              <Link href="/about">Community</Link>
              <Link href="/about">About</Link>
              <Link href="/help">Help center</Link>
              <Link href="/privacy">Privacy</Link>
              <Link href="/terms">Terms</Link>
            </nav>
            <nav className="landing-footer__socials" aria-label="Social media">
              <span role="img" aria-label="YouTube">
                            <Play size={16} fill="currentColor" aria-hidden="true" />
              </span>
              <span role="img" aria-label="X">
                <span aria-hidden="true">𝕏</span>
              </span>
              <span role="img" aria-label="Instagram">
                <Camera size={16} aria-hidden="true" />
              </span>
              <span role="img" aria-label="Discord">
                <MessageCircle size={16} aria-hidden="true" />
              </span>
            </nav>
            <span className="landing-footer__copyright">
              © {new Date().getFullYear()} Vignify. All rights reserved.
            </span>
          </div>
        </div>
      </footer>
    </main>
    </LandingAuthProvider>
  );
}

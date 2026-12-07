import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Camera,
  ChevronLeft,
  ChevronRight,
  CloudDownload,
  Crown,
  Gem,
  Flame,
  Image as ImageIcon,
  LayoutGrid,
  Layers3,
  MessageCircle,
  Music,
  Palette,
  Play,
  RefreshCw,
  Search,
  ShieldCheck,
  Smartphone,
  Sparkles,
  UsersRound,
  Video,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { ThemeSwitcher } from "@/components/theme-switcher";
import VignitiLogo from "@vignify/ui/components/VignitiLogo";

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

const wallpapers = [
  {
    id: "neon-city",
    title: "Neon City",
    rating: "4.8",
    downloads: "12.5K",
    tag: "PRO",
    image: "/images/landing/wallpaper-neon-city.png",
  },
  {
    id: "mountain-serenity",
    title: "Mountain Serenity",
    rating: "4.9",
    downloads: "8.7K",
    tag: "NEW",
    image: "/images/landing/wallpaper-mountain-serenity.png",
  },
  {
    id: "galaxy-dreams",
    title: "Galaxy Dreams",
    rating: "4.7",
    downloads: "15.2K",
    tag: "PRO",
    image: "/images/landing/wallpaper-galaxy-dreams.png",
  },
  {
    id: "nature-flow",
    title: "Nature Flow",
    rating: "4.8",
    downloads: "9.1K",
    tag: "FREE",
    image: "/images/landing/wallpaper-nature-flow.png",
  },
  {
    id: "minimal-dark",
    title: "Minimal Dark",
    rating: "4.6",
    downloads: "5.2K",
    tag: "FREE",
    image: "/images/landing/wallpaper-minimal-dark.png",
  },
  {
    id: "anime-night",
    title: "Anime Night",
    rating: "4.9",
    downloads: "7.4K",
    tag: "PRO",
    image: "/images/landing/wallpaper-anime-night.png",
  },
];

const highlights: {
  title: string;
  description: string;
  icon: LucideIcon;
}[] = [
  {
    title: "Curated Collections",
    description: "Handpicked by experts",
    icon: Zap,
  },
  {
    title: "Safe & Secure",
    description: "Verified and malware-free",
    icon: ShieldCheck,
  },
  {
    title: "Easy to Use",
    description: "Download and apply in seconds",
    icon: CloudDownload,
  },
  {
    title: "Creator Friendly",
    description: "Share, grow and earn",
    icon: UsersRound,
  },
  {
    title: "Premium Quality",
    description: "High-resolution, optimized",
    icon: Crown,
  },
];

function Brand() {
  return (
    <Link href="/" className="landing-brand" aria-label="Vignify home">
      <VignitiLogo size={32} ariaLabel="Vignify mark" />
      <span>Vignify</span>
    </Link>
  );
}

export default function HomePage() {
  return (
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
            <Link className="landing-signin" href="/login">
              Sign in
            </Link>
            <Link className="landing-button landing-button--small" href="/signup">
              Sign up
            </Link>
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
              Make Your Android
              <br />
              <span>Uniquely Yours.</span>
            </h1>
            <p className="landing-hero__description">
              Discover premium wallpapers, themes, icon packs, widgets, and more
              to personalize Android like never before.
            </p>
            <div className="landing-hero__actions">
              <Link className="landing-button" href="/explore">
                Explore Marketplace
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
              <Link className="landing-button landing-button--outline" href="#trending">
                <Play size={15} aria-hidden="true" />
                Watch Demo
              </Link>
            </div>
            <div className="landing-stats" aria-label="Vignify marketplace stats">
              <div>
                <strong>10K+</strong>
                <span>Wallpapers</span>
              </div>
              <div>
                <strong>200+</strong>
                <span>Themes</span>
              </div>
              <div>
                <strong>1K+</strong>
                <span>Icon Packs</span>
              </div>
              <div>
                <strong>500+</strong>
                <span>Creators</span>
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

      <section className="landing-highlights" aria-label="Why Vignify">
        <div className="landing-container landing-highlights__grid">
          {highlights.map(({ title, description, icon: Icon }) => (
            <div className="landing-highlight" key={title}>
              <span className="landing-highlight__icon">
                <Icon size={19} aria-hidden="true" />
              </span>
              <span>
                <strong>{title}</strong>
                <small>{description}</small>
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="landing-section landing-trending" id="trending">
        <div className="landing-container">
          <div className="landing-section__heading">
            <div>
              <span className="landing-trending__title">
                <span className="landing-trending__flame">
                  <Flame size={22} fill="currentColor" aria-hidden="true" />
                </span>
                <span>
                  <h2>Trending Now</h2>
                  <small>Popular customizations loved by the community</small>
                </span>
              </span>
            </div>
            <Link className="landing-text-link" href="/explore/wallpapers">
              View All <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>

          <nav className="landing-chips" aria-label="Wallpaper categories">
            <Link className="landing-chip landing-chip--active" href="/explore">
              <LayoutGrid size={14} aria-hidden="true" />
              All
            </Link>
            <Link className="landing-chip" href="/explore/wallpapers">
              <ImageIcon size={14} aria-hidden="true" />
              Wallpapers
            </Link>
            <Link className="landing-chip" href="/explore/themes">
              <Palette size={14} aria-hidden="true" />
              Themes
            </Link>
            <Link className="landing-chip" href="/explore/icon-packs">
              <Sparkles size={14} aria-hidden="true" />
              Icon Packs
            </Link>
            <Link className="landing-chip" href="/explore/ringtones">
              <Music size={14} aria-hidden="true" />
              Ringtones
            </Link>
            <Link className="landing-chip" href="/explore/widgets">
              <Smartphone size={14} aria-hidden="true" />
              Widgets
            </Link>
            <Link className="landing-chip" href="/explore/live-wallpapers">
              <Video size={14} aria-hidden="true" />
              Live Wallpapers
            </Link>
          </nav>

          <div className="landing-wallpapers">
            {wallpapers.map((wallpaper) => (
              <article className="landing-wallpaper" key={wallpaper.id}>
                <Image
                  src={wallpaper.image}
                  alt=""
                  fill
                  sizes="(max-width: 600px) 45vw, (max-width: 1000px) 28vw, 170px"
                  className="landing-wallpaper__photo"
                />
                <Link
                  href={`/item/${wallpaper.id}`}
                  className="landing-wallpaper__link"
                  aria-label={`View ${wallpaper.title}, rated ${wallpaper.rating}, with ${wallpaper.downloads} downloads`}
                >
                  <span className="landing-visually-hidden">
                    {wallpaper.title}, {wallpaper.rating} stars, {wallpaper.downloads} downloads,
                    {wallpaper.tag}
                  </span>
                </Link>
                <Link
                  href="/login"
                  className="landing-wallpaper__favorite"
                  aria-label={`Sign in to save ${wallpaper.title}`}
                >
                  <span className="landing-visually-hidden">Save wallpaper</span>
                </Link>
              </article>
            ))}
          </div>
          <div className="landing-carousel-controls">
            <Link href="/explore/wallpapers" aria-label="Open the wallpaper gallery">
              <ChevronLeft size={17} aria-hidden="true" />
            </Link>
            <Link href="/explore/wallpapers" aria-label="Open the wallpaper gallery">
              <ChevronRight size={17} aria-hidden="true" />
            </Link>
          </div>
          <div className="landing-carousel-dots" aria-hidden="true">
            <i className="landing-carousel-dots__active" />
            <i />
            <i />
            <i />
            <i />
          </div>
        </div>
      </section>

      <section className="landing-promo">
        <div className="landing-container">
          <div className="landing-promo__card">
            <div className="landing-promo__content">
              <div className="landing-promo__brand">
                <VignitiLogo size={58} ariaLabel="Vignify mark" />
              </div>
              <div>
                <h2>Personalize Every Moment</h2>
                <p>Why choose Vignify for your Android customization?</p>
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
  );
}

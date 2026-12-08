"use client";

import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BadgeCheck,
  CalendarDays,
  Camera,
  Compass,
  Download,
  Eye,
  FolderHeart,
  Heart,
  Home,
  Image as ImageIcon,
  Images,
  LayoutGrid,
  MapPin,
  Pencil,
  Plus,
  Settings,
  Star,
  Trash2,
  Upload,
  UserRound,
  WalletCards,
} from "lucide-react";
import {
  CONTENT_STYLES,
  WALLPAPER_DESCRIPTION_MAX_LENGTH,
  WALLPAPER_TITLE_MAX_LENGTH,
  type ContentStyle,
} from "@vignify/shared";
import { WebFooter, WebHeader } from "@/components/WebShell";

export type ProfileWallpaper = {
  id: string;
  title: string;
  description: string;
  status: string;
  rejectionReason: string | null;
  style: ContentStyle | null;
  resolution: string | null;
  viewsCount: number;
  downloadsCount: number;
  likesCount: number;
  createdAt: string;
};

export type ProfileFavorite = {
  id: string;
  wallpaperId: string;
  title: string;
  likesCount: number;
  createdAt: string;
};

export type ProfileCollection = {
  id: string;
  title: string;
  description: string;
  isPublic: boolean;
  createdAt: string;
};

export type ProfileData = {
  displayName: string;
  username: string;
  bio: string;
  location: string;
  avatarUrl: string | null;
  isVerifiedCreator: boolean;
};

type Props = {
  email: string;
  initialProfile: ProfileData;
  initialUploads: ProfileWallpaper[];
  initialFavorites: ProfileFavorite[];
  initialCollections: ProfileCollection[];
  loadError?: boolean;
  initialTab?: string;
};

const COVER_PRESETS = [
  {
    name: "Aurora Peaks",
    gradient:
      "radial-gradient(ellipse at 65% 25%, rgba(237, 22, 233, 0.42), transparent 55%), radial-gradient(ellipse at 25% 80%, rgba(0, 217, 255, 0.28), transparent 55%), linear-gradient(135deg, #130b36 0%, #2a1259 48%, #09183c 100%)",
  },
  {
    name: "Cosmic Cyan",
    gradient:
      "radial-gradient(ellipse at 70% 30%, rgba(0, 217, 255, 0.38), transparent 55%), radial-gradient(ellipse at 20% 70%, rgba(139, 44, 255, 0.42), transparent 55%), linear-gradient(135deg, #071636 0%, #102a5c 52%, #1e1147 100%)",
  },
  {
    name: "Neon Horizon",
    gradient:
      "radial-gradient(ellipse at 50% 20%, rgba(255, 98, 208, 0.38), transparent 60%), radial-gradient(ellipse at 85% 80%, rgba(23, 109, 255, 0.35), transparent 55%), linear-gradient(135deg, #1a0b2e 0%, #311052 50%, #0a1433 100%)",
  },
] as const;

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });
}

function statusBadge(status: string) {
  switch (status) {
    case "published":
      return {
        label: "LIVE",
        className: "border-cyan-400/40 bg-cyan-500/20 text-cyan-200",
      };
    case "rejected":
      return {
        label: "REJECTED",
        className: "border-rose-400/40 bg-rose-500/20 text-rose-200",
      };
    default:
      return {
        label: "PENDING",
        className: "border-amber-400/40 bg-amber-500/20 text-amber-200",
      };
  }
}

export default function ProfileClient({
  email,
  initialProfile,
  initialUploads,
  initialFavorites,
  initialCollections,
  loadError = false,
  initialTab = "My Uploads",
}: Props) {
  const router = useRouter();
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const [tab, setTab] = useState(initialTab);
  const [coverIndex, setCoverIndex] = useState(0);
  const [editingProfile, setEditingProfile] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const [name, setName] = useState(initialProfile.displayName);
  const [username, setUsername] = useState(initialProfile.username);
  const [bio, setBio] = useState(initialProfile.bio);
  const [location, setLocation] = useState(initialProfile.location);
  const [avatarUrl, setAvatarUrl] = useState(initialProfile.avatarUrl);

  const [uploads, setUploads] = useState<ProfileWallpaper[]>(initialUploads);
  const [favorites, setFavorites] = useState<ProfileFavorite[]>(initialFavorites);
  const [collections, setCollections] =
    useState<ProfileCollection[]>(initialCollections);

  const [editingWallpaper, setEditingWallpaper] =
    useState<ProfileWallpaper | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editStyle, setEditStyle] = useState<ContentStyle | "">("");
  const [savingWallpaper, setSavingWallpaper] = useState(false);

  const [newCollectionTitle, setNewCollectionTitle] = useState("");
  const [newCollectionPublic, setNewCollectionPublic] = useState(false);
  const [creatingCollection, setCreatingCollection] = useState(false);

  const [notice, setNotice] = useState("");

  const tabs = [
    { label: "My Uploads", Icon: Upload },
    { label: "Liked", Icon: Heart },
    { label: "Collections", Icon: FolderHeart },
    { label: "Stats", Icon: LayoutGrid },
    { label: "Settings", Icon: Settings },
    { label: "Earnings", Icon: WalletCards },
  ];

  const totalViews = uploads.reduce((sum, item) => sum + item.viewsCount, 0);
  const totalDownloads = uploads.reduce((sum, item) => sum + item.downloadsCount, 0);
  const totalLikes = uploads.reduce((sum, item) => sum + item.likesCount, 0);
  const publishedCount = uploads.filter((u) => u.status === "published").length;
  const pendingCount = uploads.filter((u) => u.status === "pending").length;
  const rejectedCount = uploads.filter((u) => u.status === "rejected").length;
  const initials = (name[0] || email[0] || "V").toUpperCase();

  const statCards = [
    {
      label: "Uploads",
      value: uploads.length,
      Icon: Upload,
      iconStyle: "border-purple-400/35 bg-purple-500/20 text-purple-300",
    },
    {
      label: "Views",
      value: totalViews,
      Icon: Eye,
      iconStyle: "border-indigo-400/35 bg-indigo-500/20 text-indigo-300",
    },
    {
      label: "Downloads",
      value: totalDownloads,
      Icon: Download,
      iconStyle: "border-cyan-400/35 bg-cyan-500/20 text-cyan-300",
    },
    {
      label: "Likes",
      value: totalLikes,
      Icon: Heart,
      iconStyle: "border-pink-400/35 bg-pink-500/20 text-pink-300",
    },
    {
      label: "Collections",
      value: collections.length,
      Icon: LayoutGrid,
      iconStyle: "border-violet-400/35 bg-violet-500/20 text-violet-300",
    },
    {
      label: "Published",
      value: publishedCount,
      Icon: Star,
      iconStyle: "border-amber-400/35 bg-amber-500/20 text-amber-300",
    },
  ];

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (savingProfile) return;
    setSavingProfile(true);
    setNotice("");

    try {
      const response = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          displayName: name.trim(),
          username: username.trim() || null,
          bio: bio.trim(),
          location: location.trim(),
        }),
        credentials: "same-origin",
      });

      const json = (await response.json().catch(() => ({}))) as {
        error?: string;
        profile?: {
          display_name: string;
          username: string | null;
          bio: string;
          location: string;
        };
      };

      if (!response.ok || !json.profile) {
        throw new Error(json.error ?? "Unable to save profile.");
      }

      setName(json.profile.display_name);
      setUsername(json.profile.username ?? "");
      setBio(json.profile.bio);
      setLocation(json.profile.location);
      setEditingProfile(false);
      setNotice("Profile updated.");
      router.refresh();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Unable to save profile.");
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleAvatarChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || uploadingAvatar) return;

    setUploadingAvatar(true);
    setNotice("");

    try {
      const body = new FormData();
      body.append("avatar", file);
      const res = await fetch("/api/profile/avatar", {
        method: "POST",
        body,
        credentials: "same-origin",
      });
      const json = (await res.json().catch(() => ({}))) as {
        error?: string;
        avatarUrl?: string;
      };
      if (!res.ok || !json.avatarUrl) {
        throw new Error(json.error ?? "Unable to upload avatar.");
      }
      setAvatarUrl(json.avatarUrl);
      setNotice("Avatar updated.");
      router.refresh();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Unable to upload avatar.");
    } finally {
      setUploadingAvatar(false);
    }
  }

  function openWallpaperEditor(item: ProfileWallpaper) {
    setEditingWallpaper(item);
    setEditTitle(item.title);
    setEditDescription(item.description);
    setEditStyle(item.style ?? "");
  }

  async function saveWallpaperEdit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingWallpaper || savingWallpaper) return;
    setSavingWallpaper(true);
    setNotice("");

    try {
      const res = await fetch(`/api/wallpapers/${editingWallpaper.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: editTitle.trim(),
          description: editDescription.trim(),
          style: editStyle || null,
        }),
        credentials: "same-origin",
      });
      const json = (await res.json().catch(() => ({}))) as {
        error?: string;
        wallpaper?: { title: string; description: string; style: ContentStyle | null };
      };
      if (!res.ok || !json.wallpaper) {
        throw new Error(json.error ?? "Unable to update wallpaper.");
      }

      setUploads((prev) =>
        prev.map((u) =>
          u.id === editingWallpaper.id
            ? {
                ...u,
                title: json.wallpaper!.title,
                description: json.wallpaper!.description,
                style: json.wallpaper!.style,
              }
            : u,
        ),
      );
      setEditingWallpaper(null);
      setNotice("Wallpaper updated.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Unable to update wallpaper.");
    } finally {
      setSavingWallpaper(false);
    }
  }

  async function deleteWallpaper(item: ProfileWallpaper) {
    if (!window.confirm(`Delete "${item.title}" permanently?`)) return;
    setNotice("");

    try {
      const res = await fetch(`/api/wallpapers/${item.id}`, {
        method: "DELETE",
        credentials: "same-origin",
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        throw new Error(json.error ?? "Unable to delete wallpaper.");
      }
      setUploads((prev) => prev.filter((u) => u.id !== item.id));
      setNotice(`Deleted "${item.title}".`);
      router.refresh();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Unable to delete wallpaper.");
    }
  }

  async function removeFavorite(wallpaperId: string) {
    try {
      const res = await fetch(
        `/api/favorites?wallpaperId=${encodeURIComponent(wallpaperId)}`,
        { method: "DELETE", credentials: "same-origin" },
      );
      if (!res.ok) throw new Error("Unable to remove favorite.");
      setFavorites((prev) => prev.filter((f) => f.wallpaperId !== wallpaperId));
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Unable to remove favorite.");
    }
  }

  async function createCollection(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const title = newCollectionTitle.trim();
    if (!title || creatingCollection) return;
    setCreatingCollection(true);
    setNotice("");

    try {
      const res = await fetch("/api/collections", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, isPublic: newCollectionPublic }),
        credentials: "same-origin",
      });
      const json = (await res.json().catch(() => ({}))) as {
        error?: string;
        collection?: ProfileCollection;
      };
      if (!res.ok || !json.collection) {
        throw new Error(json.error ?? "Unable to create collection.");
      }
      setCollections((prev) => [json.collection!, ...prev]);
      setNewCollectionTitle("");
      setNewCollectionPublic(false);
      setNotice(`Collection "${json.collection.title}" created.`);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Unable to create collection.");
    } finally {
      setCreatingCollection(false);
    }
  }

  return (
    <div className="landing-page flex min-h-screen flex-col pb-16 md:pb-0">
      <div className="landing-ambient" aria-hidden="true">
        <span className="landing-ambient__glow landing-ambient__glow--one" />
        <span className="landing-ambient__glow landing-ambient__glow--two" />
        <span className="landing-ambient__stars" />
      </div>

      <WebHeader
        active="profile"
        showMarketplaceBadge
        user={{ displayName: name, avatarUrl }}
        onNotifyClick={() => setNotice("You're all caught up!")}
      />

      <main className="relative z-10 mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
        {/* Hero Profile Banner */}
        <section
          className="relative overflow-hidden rounded-[22px] border border-purple-400/30 p-6 shadow-[0_24px_60px_rgba(3,8,23,0.75)] sm:p-8"
          style={{ background: COVER_PRESETS[coverIndex].gradient }}
        >
          {/* Decorative mountain silhouette SVG matching Vignify hero */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1200 260"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full opacity-45"
          >
            <path
              d="M0 260 L0 175 L160 125 L310 165 L520 65 L690 140 L890 82 L1060 148 L1200 105 L1200 260 Z"
              fill="rgba(7, 15, 42, 0.68)"
            />
            <path
              d="M0 260 L0 205 L210 155 L420 198 L610 112 L790 180 L980 132 L1200 185 L1200 260 Z"
              fill="rgba(3, 8, 23, 0.85)"
            />
          </svg>

          <button
            type="button"
            onClick={() => setCoverIndex((idx) => (idx + 1) % COVER_PRESETS.length)}
            className="absolute right-4 top-4 z-10 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#071329]/75 px-3 py-1.5 text-[11px] font-medium text-slate-200 backdrop-blur-md transition hover:border-purple-400/60 hover:text-white"
          >
            <Camera size={13} aria-hidden="true" />
            Edit Cover
          </button>

          <div className="relative z-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <div className="relative h-24 w-24 shrink-0 sm:h-28 sm:w-28">
                <div className="h-full w-full rounded-full bg-gradient-to-tr from-[#852bff] via-[#ed16e9] to-[#00d9ff] p-[3px] shadow-[0_0_28px_rgba(168,85,247,0.5)]">
                  <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-[#09122d]">
                    {avatarUrl ? (
                      <Image
                        src={avatarUrl}
                        alt="Creator avatar"
                        width={112}
                        height={112}
                        unoptimized
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span className="bg-gradient-to-br from-[#ff62d0] to-[#00d9ff] bg-clip-text text-4xl font-black text-transparent">
                        {initials}
                      </span>
                    )}
                  </div>
                </div>
                <span
                  aria-label="Online"
                  className="absolute bottom-1 right-1 h-4 w-4 rounded-full border-2 border-[#081028] bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.7)]"
                />
              </div>

              <div className="min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="truncate text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                    {name}
                  </h1>
                  {initialProfile.isVerifiedCreator && (
                    <BadgeCheck
                      size={20}
                      className="shrink-0 text-[#38bdf8]"
                      aria-label="Verified creator"
                    />
                  )}
                </div>

                <p className="text-sm font-medium text-indigo-200/80">
                  @{username || email.split("@")[0] || "creator"}
                </p>

                <p className="max-w-xl text-sm text-slate-200/90">
                  {bio || "Share your favorite wallpapers with the Vignify community."}
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-300/85">
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays size={14} className="text-indigo-300" aria-hidden="true" />
                    Joined Vignify
                  </span>
                  {location && (
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin size={14} className="text-cyan-300" aria-hidden="true" />
                      {location}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 md:self-end">
              <input
                ref={avatarInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={handleAvatarChange}
              />
              <button
                type="button"
                disabled={uploadingAvatar}
                onClick={() => avatarInputRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-full border border-purple-400/45 bg-[#09122d]/80 px-4 py-2.5 text-xs font-semibold text-white backdrop-blur-md transition hover:border-purple-300 hover:bg-purple-500/20 disabled:opacity-50"
              >
                <Camera size={14} aria-hidden="true" />
                {uploadingAvatar ? "Uploading..." : "Change Avatar"}
              </button>

              <button
                type="button"
                onClick={() => setEditingProfile(true)}
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#852bff] to-[#ed16e9] px-5 py-2.5 text-xs font-bold text-white shadow-[0_0_24px_rgba(139,44,255,0.45)] transition hover:brightness-110"
              >
                <Pencil size={14} aria-hidden="true" />
                Edit Profile
              </button>
            </div>
          </div>
        </section>

        {/* 6 Metric Cards Row */}
        <section
          aria-label="Creator metrics"
          className="mt-5 grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-6"
        >
          {statCards.map(({ label, value, Icon, iconStyle }) => (
            <article
              key={label}
              className="flex items-center gap-3.5 rounded-2xl border border-indigo-400/20 bg-[#071329]/80 px-4 py-3.5 backdrop-blur-md transition hover:border-purple-400/45"
            >
              <span
                className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl border ${iconStyle}`}
              >
                <Icon size={18} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <strong className="block text-lg font-extrabold leading-tight text-white">
                  {value.toLocaleString("en-IN")}
                </strong>
                <span className="text-[11px] font-medium text-slate-400">
                  {label}
                </span>
              </div>
            </article>
          ))}
        </section>

        {/* Horizontal Tabs Bar */}
        <nav
          aria-label="Profile sections"
          className="mt-6 flex gap-2 overflow-x-auto border-b border-indigo-400/20 pb-3.5"
        >
          {tabs.map(({ label, Icon }) => {
            const isActive = tab === label;
            return (
              <button
                key={label}
                type="button"
                onClick={() => setTab(label)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition ${
                  isActive
                    ? "bg-gradient-to-r from-[#852bff] to-[#ed16e9] text-white shadow-[0_0_22px_rgba(139,44,255,0.45)]"
                    : "text-slate-300/80 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon size={15} aria-hidden="true" />
                {label}
              </button>
            );
          })}
        </nav>

        {notice && (
          <p
            className="mt-4 rounded-xl border border-cyan-400/30 bg-cyan-500/10 px-4 py-2.5 text-xs font-medium text-cyan-200"
            role="status"
          >
            {notice}
          </p>
        )}

        {/* Modals */}
        {editingProfile && (
          <div
            className="fixed inset-0 z-50 grid place-items-center bg-black/75 p-4 backdrop-blur-sm"
            role="presentation"
            onClick={() => setEditingProfile(false)}
          >
            <form
              className="w-full max-w-md space-y-4 rounded-2xl border border-purple-400/35 bg-[#071329] p-6 shadow-2xl"
              onSubmit={saveProfile}
              onClick={(event) => event.stopPropagation()}
            >
              <h2 className="text-lg font-bold text-white">Edit profile</h2>

              <label className="grid gap-1.5 text-xs font-medium text-slate-300">
                Display name
                <input
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  maxLength={100}
                  required
                  className="rounded-xl border border-indigo-400/25 bg-[#030817] px-3.5 py-2.5 text-sm text-white outline-none focus:border-purple-400"
                />
              </label>

              <label className="grid gap-1.5 text-xs font-medium text-slate-300">
                Username (lowercase letters, numbers, -, _)
                <input
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  maxLength={32}
                  placeholder="your-handle"
                  className="rounded-xl border border-indigo-400/25 bg-[#030817] px-3.5 py-2.5 text-sm text-white outline-none focus:border-purple-400"
                />
              </label>

              <label className="grid gap-1.5 text-xs font-medium text-slate-300">
                Location
                <input
                  value={location}
                  onChange={(event) => setLocation(event.target.value)}
                  maxLength={100}
                  placeholder="City, Country"
                  className="rounded-xl border border-indigo-400/25 bg-[#030817] px-3.5 py-2.5 text-sm text-white outline-none focus:border-purple-400"
                />
              </label>

              <label className="grid gap-1.5 text-xs font-medium text-slate-300">
                Bio
                <textarea
                  value={bio}
                  onChange={(event) => setBio(event.target.value)}
                  maxLength={500}
                  rows={3}
                  className="rounded-xl border border-indigo-400/25 bg-[#030817] px-3.5 py-2.5 text-sm text-white outline-none focus:border-purple-400"
                />
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingProfile(false)}
                  disabled={savingProfile}
                  className="rounded-full border border-indigo-400/25 px-4 py-2 text-xs font-medium text-slate-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="rounded-full bg-gradient-to-r from-[#852bff] to-[#ed16e9] px-5 py-2 text-xs font-bold text-white shadow-[0_0_20px_rgba(139,44,255,0.4)] disabled:opacity-50"
                >
                  {savingProfile ? "Saving..." : "Save profile"}
                </button>
              </div>
            </form>
          </div>
        )}

        {editingWallpaper && (
          <div
            className="fixed inset-0 z-50 grid place-items-center bg-black/75 p-4 backdrop-blur-sm"
            role="presentation"
            onClick={() => setEditingWallpaper(null)}
          >
            <form
              className="w-full max-w-md space-y-4 rounded-2xl border border-purple-400/35 bg-[#071329] p-6 shadow-2xl"
              onSubmit={saveWallpaperEdit}
              onClick={(event) => event.stopPropagation()}
            >
              <h2 className="text-lg font-bold text-white">Edit wallpaper</h2>

              <label className="grid gap-1.5 text-xs font-medium text-slate-300">
                Title
                <input
                  value={editTitle}
                  onChange={(event) => setEditTitle(event.target.value)}
                  maxLength={WALLPAPER_TITLE_MAX_LENGTH}
                  required
                  className="rounded-xl border border-indigo-400/25 bg-[#030817] px-3.5 py-2.5 text-sm text-white outline-none focus:border-purple-400"
                />
              </label>

              <label className="grid gap-1.5 text-xs font-medium text-slate-300">
                Description
                <textarea
                  value={editDescription}
                  onChange={(event) => setEditDescription(event.target.value)}
                  maxLength={WALLPAPER_DESCRIPTION_MAX_LENGTH}
                  rows={3}
                  className="rounded-xl border border-indigo-400/25 bg-[#030817] px-3.5 py-2.5 text-sm text-white outline-none focus:border-purple-400"
                />
              </label>

              <label className="grid gap-1.5 text-xs font-medium text-slate-300">
                Style
                <select
                  value={editStyle}
                  onChange={(event) =>
                    setEditStyle(event.target.value as ContentStyle | "")
                  }
                  className="rounded-xl border border-indigo-400/25 bg-[#030817] px-3.5 py-2.5 text-sm text-white outline-none"
                >
                  <option value="">Unspecified</option>
                  {CONTENT_STYLES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingWallpaper(null)}
                  disabled={savingWallpaper}
                  className="rounded-full border border-indigo-400/25 px-4 py-2 text-xs font-medium text-slate-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingWallpaper}
                  className="rounded-full bg-gradient-to-r from-[#852bff] to-[#ed16e9] px-5 py-2 text-xs font-bold text-white disabled:opacity-50"
                >
                  {savingWallpaper ? "Saving..." : "Save changes"}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Active Tab Content */}
        <section className="mt-6">
          {tab === "Earnings" ? (
            <div className="surface-card p-6 sm:p-8">
              <h2 className="text-lg font-bold text-white">Earnings account</h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300/80">
                Creator monetization and payout setup will be enabled once a payment
                provider is approved. No bank or payment details are collected yet.
              </p>
              <Link
                href="/creator"
                className="vignify-interactive vignify-button-primary mt-5"
              >
                Explore creator tools
              </Link>
            </div>
          ) : tab === "Settings" ? (
            <div className="surface-card p-6 sm:p-8">
              <h2 className="text-lg font-bold text-white">Profile settings</h2>
              <p className="mt-2 text-sm text-slate-200">
                Signed in as: <span className="text-cyan-300">{email}</span>
              </p>
              <p className="mt-2 text-sm text-slate-400">
                Use <strong>Edit Profile</strong> or <strong>Change Avatar</strong> above
                to update your public creator identity.
              </p>
            </div>
          ) : tab === "Stats" ? (
            <div className="surface-card p-6 sm:p-8">
              <h2 className="text-lg font-bold text-white">Creator statistics</h2>
              <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-indigo-400/20 bg-[#030817]/70 p-4">
                  <span className="text-xs text-slate-400">Published</span>
                  <p className="mt-1 text-2xl font-bold text-cyan-300">
                    {publishedCount}
                  </p>
                </div>
                <div className="rounded-2xl border border-indigo-400/20 bg-[#030817]/70 p-4">
                  <span className="text-xs text-slate-400">Pending Review</span>
                  <p className="mt-1 text-2xl font-bold text-amber-300">
                    {pendingCount}
                  </p>
                </div>
                <div className="rounded-2xl border border-indigo-400/20 bg-[#030817]/70 p-4">
                  <span className="text-xs text-slate-400">Rejected</span>
                  <p className="mt-1 text-2xl font-bold text-rose-300">
                    {rejectedCount}
                  </p>
                </div>
                <div className="rounded-2xl border border-indigo-400/20 bg-[#030817]/70 p-4">
                  <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                    <Eye size={13} /> Total Views
                  </span>
                  <p className="mt-1 text-2xl font-bold text-white">
                    {totalViews.toLocaleString("en-IN")}
                  </p>
                </div>
                <div className="rounded-2xl border border-indigo-400/20 bg-[#030817]/70 p-4">
                  <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                    <Download size={13} /> Total Downloads
                  </span>
                  <p className="mt-1 text-2xl font-bold text-white">
                    {totalDownloads.toLocaleString("en-IN")}
                  </p>
                </div>
                <div className="rounded-2xl border border-indigo-400/20 bg-[#030817]/70 p-4">
                  <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                    <Heart size={13} /> Total Likes
                  </span>
                  <p className="mt-1 text-2xl font-bold text-white">
                    {totalLikes.toLocaleString("en-IN")}
                  </p>
                </div>
              </div>
            </div>
          ) : tab === "Liked" ? (
            <div>
              <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-xl border border-pink-400/35 bg-pink-500/20 text-pink-300">
                    <Heart size={18} aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="text-lg font-bold text-white">
                      Liked Wallpapers ({favorites.length})
                    </h2>
                    <p className="text-xs text-slate-400">
                      Wallpapers you have saved as favorites.
                    </p>
                  </div>
                </div>
                <Link
                  href="/explore"
                  className="vignify-interactive vignify-button-primary"
                >
                  Explore More
                </Link>
              </div>

              {favorites.length === 0 ? (
                <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-purple-400/40 bg-[#071329]/75 px-6 py-12 text-center">
                  <Heart size={34} className="text-pink-400" aria-hidden="true" />
                  <h3 className="mt-4 text-lg font-bold text-white">
                    No liked wallpapers yet
                  </h3>
                  <p className="mt-1.5 text-xs text-slate-400">
                    Tap Like on any wallpaper to save it here.
                  </p>
                  <Link
                    href="/explore"
                    className="vignify-interactive vignify-button-primary mt-5"
                  >
                    Browse Wallpapers
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                  {favorites.map((fav) => (
                    <article key={fav.id} className="vignify-card group relative">
                      <Link
                        href={`/wallpapers/${fav.wallpaperId}`}
                        className="block relative aspect-[3/4] overflow-hidden bg-[#0b1831]"
                      >
                        <Image
                          src={`/api/wallpapers/${fav.wallpaperId}/image`}
                          alt={fav.title}
                          fill
                          unoptimized
                          sizes="(max-width: 640px) 50vw, 25vw"
                          className="object-cover transition duration-500 group-hover:scale-105"
                        />
                      </Link>
                      <button
                        type="button"
                        onClick={() => void removeFavorite(fav.wallpaperId)}
                        aria-label={`Unlike ${fav.title}`}
                        className="absolute right-2.5 top-2.5 z-10 grid h-8 w-8 place-items-center rounded-full bg-black/70 text-white/85 backdrop-blur-md transition hover:text-rose-400"
                      >
                        <Trash2 size={14} />
                      </button>
                      <div className="p-3.5">
                        <h3 className="truncate text-sm font-semibold text-white">
                          {fav.title}
                        </h3>
                        <p className="mt-1 text-xs text-slate-400">
                          {fav.likesCount.toLocaleString("en-IN")} likes
                        </p>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          ) : tab === "Collections" ? (
            <div className="surface-card p-6 sm:p-8">
              <h2 className="text-lg font-bold text-white">
                Collections ({collections.length})
              </h2>
              <form onSubmit={createCollection} className="mt-4 flex flex-wrap gap-3">
                <input
                  type="text"
                  value={newCollectionTitle}
                  onChange={(e) => setNewCollectionTitle(e.target.value)}
                  placeholder="New collection title..."
                  maxLength={80}
                  className="min-w-[200px] flex-1 rounded-full border border-indigo-400/25 bg-[#030817] px-4 py-2.5 text-sm text-white outline-none focus:border-purple-400"
                />
                <label className="inline-flex items-center gap-2 text-xs text-slate-300">
                  <input
                    type="checkbox"
                    checked={newCollectionPublic}
                    onChange={(e) => setNewCollectionPublic(e.target.checked)}
                  />
                  Public
                </label>
                <button
                  type="submit"
                  disabled={creatingCollection || !newCollectionTitle.trim()}
                  className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#852bff] to-[#ed16e9] px-5 py-2.5 text-xs font-bold text-white disabled:opacity-50"
                >
                  <Plus size={15} />
                  Create Collection
                </button>
              </form>

              {collections.length === 0 ? (
                <p className="mt-6 text-sm text-slate-400">
                  You haven&apos;t created any collections yet. Create one above or click
                  Save on any wallpaper detail page.
                </p>
              ) : (
                <div className="mt-6 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                  {collections.map((col) => (
                    <div
                      key={col.id}
                      className="rounded-2xl border border-indigo-400/20 bg-[#030817]/70 p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <strong className="truncate text-sm text-white">
                          {col.title}
                        </strong>
                        <span className="rounded-full border border-purple-400/30 bg-purple-500/15 px-2.5 py-0.5 text-[10px] font-medium text-purple-200">
                          {col.isPublic ? "Public" : "Private"}
                        </span>
                      </div>
                      {col.description && (
                        <p className="mt-1.5 text-xs text-slate-400">
                          {col.description}
                        </p>
                      )}
                      <p className="mt-2 text-[11px] text-slate-500">
                        Created {formatDate(col.createdAt)}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            /* My Uploads */
            <div>
              <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-xl border border-purple-400/35 bg-gradient-to-br from-purple-500/25 to-pink-500/20 text-purple-200">
                    <Upload size={18} aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="text-lg font-bold text-white">My Uploads</h2>
                    <p className="text-xs text-slate-400">
                      Manage and view all your uploaded wallpapers.
                    </p>
                  </div>
                </div>

                <Link
                  href="/creator/upload"
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#852bff] to-[#ed16e9] px-5 py-2.5 text-xs font-bold text-white shadow-[0_0_24px_rgba(139,44,255,0.45)] transition hover:brightness-110"
                >
                  <Plus size={15} aria-hidden="true" />
                  Upload Wallpaper
                </Link>
              </div>

              {loadError ? (
                <div
                  className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-rose-400/40 bg-[#071329]/75 px-6 py-12 text-center"
                  role="alert"
                >
                  <Images size={32} className="text-rose-300" aria-hidden="true" />
                  <h3 className="mt-4 text-lg font-bold text-white">
                    Unable to load wallpapers
                  </h3>
                  <p className="mt-1.5 text-xs text-slate-400">
                    Please refresh the page and try again.
                  </p>
                </div>
              ) : uploads.length === 0 ? (
                <div className="flex min-h-68 flex-col items-center justify-center rounded-2xl border border-dashed border-purple-400/45 bg-gradient-to-b from-[#0b1533]/80 to-[#060d22]/90 px-6 py-14 text-center shadow-[inset_0_0_50px_rgba(139,44,255,0.08)]">
                  <div className="grid h-16 w-16 place-items-center rounded-2xl border border-purple-400/35 bg-gradient-to-br from-[#852bff]/30 via-[#ed16e9]/25 to-[#00d9ff]/25 text-purple-200 shadow-[0_0_30px_rgba(168,85,247,0.3)]">
                    <ImageIcon size={30} aria-hidden="true" />
                  </div>
                  <h3 className="mt-5 text-lg font-bold text-white">
                    No wallpapers yet
                  </h3>
                  <p className="mt-1.5 max-w-md text-xs text-slate-400">
                    Upload your first wallpaper and share it with the Vignify community.
                  </p>
                  <Link
                    href="/creator/upload"
                    className="mt-6 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#852bff] to-[#ed16e9] px-6 py-3 text-xs font-bold text-white shadow-[0_0_26px_rgba(139,44,255,0.45)] transition hover:brightness-110"
                  >
                    <Plus size={15} aria-hidden="true" />
                    Upload Your First Wallpaper
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                  {uploads.map((item) => {
                    const badge = statusBadge(item.status);
                    return (
                      <article key={item.id} className="vignify-card group relative">
                        <div className="relative aspect-[3/4] overflow-hidden bg-[#0b1831]">
                          <Image
                            src={`/api/wallpapers/${item.id}/image`}
                            alt={item.title}
                            fill
                            unoptimized
                            sizes="(max-width: 640px) 50vw, 25vw"
                            className="object-cover transition duration-500 group-hover:scale-105"
                          />

                          <span
                            className={`absolute left-3 top-3 rounded-full border px-2.5 py-0.5 text-[10px] font-bold backdrop-blur-md ${badge.className}`}
                          >
                            {badge.label}
                          </span>

                          <div className="absolute right-2.5 top-2.5 z-10 flex gap-1.5">
                            <button
                              type="button"
                              className="grid h-8 w-8 place-items-center rounded-full bg-black/70 text-white/85 backdrop-blur-md transition hover:text-cyan-300"
                              aria-label={`Edit ${item.title}`}
                              title="Edit details"
                              onClick={() => openWallpaperEditor(item)}
                            >
                              <Pencil size={14} />
                            </button>
                            <button
                              type="button"
                              className="grid h-8 w-8 place-items-center rounded-full bg-black/70 text-white/85 backdrop-blur-md transition hover:text-rose-400"
                              aria-label={`Delete ${item.title}`}
                              title="Delete wallpaper"
                              onClick={() => void deleteWallpaper(item)}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>

                        <div className="p-3.5">
                          <h3 className="truncate text-sm font-semibold text-white">
                            {item.title}
                          </h3>
                          <p className="mt-1 truncate text-xs text-slate-400">
                            {item.status === "rejected" && item.rejectionReason
                              ? `Reason: ${item.rejectionReason}`
                              : formatDate(item.createdAt)}
                          </p>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </section>
      </main>

      <WebFooter />

      {/* Mobile bottom navigation */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-40 flex h-16 items-center justify-around border-t border-indigo-400/20 bg-[#030817]/95 backdrop-blur-xl md:hidden"
      >
        <Link href="/" aria-label="Home" className="p-2 text-slate-400 hover:text-white">
          <Home size={20} />
        </Link>
        <Link href="/explore" aria-label="Explore" className="p-2 text-slate-400 hover:text-white">
          <Compass size={20} />
        </Link>
        <Link
          href="/creator/upload"
          aria-label="Upload wallpaper"
          className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-r from-[#852bff] to-[#ed16e9] text-white shadow-[0_0_20px_rgba(139,44,255,0.5)]"
        >
          <Plus size={20} />
        </Link>
        <Link href="/profile" aria-label="My profile" className="p-2 text-[#00d9ff]">
          <UserRound size={20} />
        </Link>
        <Link
          href="/profile?tab=collections"
          aria-label="Collections"
          className="p-2 text-slate-400 hover:text-white"
        >
          <FolderHeart size={20} />
        </Link>
      </nav>
    </div>
  );
}

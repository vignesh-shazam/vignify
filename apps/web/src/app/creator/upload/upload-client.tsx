"use client";

import {
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import Image from "next/image";
import Link from "next/link";
import {
  CheckCircle2,
  CloudUpload,
  Globe2,
  ShieldCheck,
  Sparkles,
  Star,
  UploadCloud,
  X,
} from "lucide-react";
import {
  CONTENT_STYLES,
  WALLPAPER_DESCRIPTION_MAX_LENGTH,
  WALLPAPER_TEXT_PATTERN,
  WALLPAPER_TITLE_MAX_LENGTH,
  type ContentStyle,
} from "@vignify/shared";
import { WebFooter, WebHeader } from "@/components/WebShell";

export default function CreatorUploadClient({ email }: { email: string }) {
  const inputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [style, setStyle] = useState<ContentStyle | "">("");
  const [resolution, setResolution] = useState("");
  const [tags, setTags] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    if (!preview) return;
    return () => URL.revokeObjectURL(preview);
  }, [preview]);

  function chooseFile(next: File | undefined) {
    if (!next) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(next.type)) {
      setStatus("Choose a JPG, PNG or WebP image.");
      return;
    }

    if (next.size === 0) {
      setStatus("The selected image is empty.");
      return;
    }

    if (next.size > 10 * 1024 * 1024) {
      setStatus("The image must be 10 MB or smaller.");
      return;
    }

    setFile(next);
    setPreview(URL.createObjectURL(next));
    setStatus("");
  }

  function onFileChange(event: ChangeEvent<HTMLInputElement>) {
    chooseFile(event.target.files?.[0]);
  }

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    chooseFile(event.dataTransfer.files?.[0]);
  }

  function handleTitleChange(value: string) {
    if (!WALLPAPER_TEXT_PATTERN.test(value)) {
      setStatus("Use letters, numbers, spaces, and special characters only.");
      return;
    }

    if (value.length > WALLPAPER_TITLE_MAX_LENGTH) {
      setStatus(`The title cannot exceed ${WALLPAPER_TITLE_MAX_LENGTH} characters.`);
      return;
    }

    setTitle(value);
    setStatus("");
  }

  function handleDescriptionChange(value: string) {
    if (!WALLPAPER_TEXT_PATTERN.test(value)) {
      setStatus("Use letters, numbers, spaces, and special characters only.");
      return;
    }

    if (value.length > WALLPAPER_DESCRIPTION_MAX_LENGTH) {
      setStatus(
        `The description cannot exceed ${WALLPAPER_DESCRIPTION_MAX_LENGTH} characters.`,
      );
      return;
    }

    setDescription(value);
    setStatus("");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const cleanTitle = title.trim();
    const cleanDescription = description.trim();

    if (!file) {
      setStatus("Choose a wallpaper image first.");
      return;
    }

    if (!cleanTitle) {
      setStatus("Please provide a wallpaper title.");
      return;
    }

    if (cleanTitle.length > WALLPAPER_TITLE_MAX_LENGTH) {
      setStatus(`The title cannot exceed ${WALLPAPER_TITLE_MAX_LENGTH} characters.`);
      return;
    }

    if (cleanDescription.length > WALLPAPER_DESCRIPTION_MAX_LENGTH) {
      setStatus(
        `The description cannot exceed ${WALLPAPER_DESCRIPTION_MAX_LENGTH} characters.`,
      );
      return;
    }

    if (
      !WALLPAPER_TEXT_PATTERN.test(cleanTitle) ||
      !WALLPAPER_TEXT_PATTERN.test(cleanDescription)
    ) {
      setStatus("Use letters, numbers, spaces, and special characters only.");
      return;
    }

    setBusy(true);
    setStatus("");

    try {
      const body = new FormData();
      body.append("image", file);
      body.append("title", cleanTitle);
      body.append("description", cleanDescription);
      if (style) body.append("style", style);
      if (resolution.trim()) body.append("resolution", resolution.trim());
      if (tags.trim()) body.append("tags", tags.trim());

      const response = await fetch("/api/wallpapers/upload", {
        method: "POST",
        body,
        credentials: "same-origin",
      });

      const result: { error?: string; message?: string } = await response
        .json()
        .catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          result.error ||
            result.message ||
            `Upload failed (HTTP ${response.status}).`,
        );
      }

      setStatus(result.message || "Wallpaper submitted for review.");
      setFile(null);
      setPreview("");
      setTitle("");
      setDescription("");
      setStyle("");
      setResolution("");
      setTags("");

      if (inputRef.current) {
        inputRef.current.value = "";
      }
    } catch (error) {
      setStatus(
        error instanceof Error ? error.message : "Upload failed. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="landing-page flex min-h-screen flex-col">
      <div className="landing-ambient" aria-hidden="true">
        <span className="landing-ambient__glow landing-ambient__glow--one" />
        <span className="landing-ambient__glow landing-ambient__glow--two" />
        <span className="landing-ambient__stars" />
      </div>

      <WebHeader
        active="creators"
        showMarketplaceBadge
        user={{ displayName: email.split("@")[0] || "Creator" }}
      />

      <main className="relative z-10 mx-auto w-full max-w-[1320px] flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-[#00d9ff]">
              <Sparkles size={14} aria-hidden="true" />
              CREATOR STUDIO
            </p>
            <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Create. Share. <span className="text-gradient">Inspire.</span>
            </h1>
            <p className="mt-2 max-w-xl text-sm text-slate-300/80">
              Upload your wallpapers and showcase your work to the global Vignify community.
            </p>
          </div>

          <Link href="/profile" className="vignify-interactive">
            View My Uploads
          </Link>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.65fr_0.95fr] lg:items-start">
          <form
            className="surface-card space-y-5 p-5 sm:p-7"
            onSubmit={submit}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-white">Upload your wallpaper</h2>
                <p className="text-xs text-slate-400">
                  Share your next favorite with the community.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 text-[11px] font-medium text-cyan-200">
                <ShieldCheck size={14} aria-hidden="true" />
                Secure upload
              </span>
            </div>

            <input
              ref={inputRef}
              className="hidden"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={onFileChange}
            />

            <div
              className={`flex min-h-48 cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed p-6 text-center transition ${
                dragging
                  ? "border-cyan-400 bg-cyan-500/10"
                  : "border-purple-400/45 bg-[#030817]/65 hover:border-purple-400"
              }`}
              onClick={(event) => {
                if ((event.target as HTMLElement).closest("button")) return;
                if (!preview) inputRef.current?.click();
              }}
              onKeyDown={(event) => {
                if (!preview && (event.key === "Enter" || event.key === " ")) {
                  event.preventDefault();
                  inputRef.current?.click();
                }
              }}
              role="button"
              tabIndex={0}
              aria-label={preview ? "Selected wallpaper preview" : "Choose a wallpaper image"}
              onDragOver={(event) => {
                event.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={onDrop}
            >
              {preview ? (
                <div className="relative flex w-full justify-center">
                  <Image
                    src={preview}
                    alt="Selected wallpaper preview"
                    width={1200}
                    height={1200}
                    unoptimized
                    className="max-h-64 w-auto rounded-xl object-contain"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setFile(null);
                      setPreview("");
                      setStatus("");
                      if (inputRef.current) inputRef.current.value = "";
                    }}
                    aria-label="Remove selected image"
                    className="absolute right-0 top-0 grid h-8 w-8 place-items-center rounded-full bg-black/80 text-white hover:text-rose-400"
                  >
                    <X size={16} />
                  </button>
                </div>
              ) : (
                <>
                  <CloudUpload size={38} className="mb-3 text-purple-400" aria-hidden="true" />
                  <strong className="text-sm text-white">
                    Drag &amp; drop your wallpaper here
                  </strong>
                  <span className="mt-1 text-xs text-slate-400">
                    or click to browse files
                  </span>
                  <button
                    type="button"
                    onClick={() => inputRef.current?.click()}
                    className="mt-4 rounded-full bg-gradient-to-r from-[#852bff] to-[#ed16e9] px-6 py-2 text-xs font-bold text-white shadow-[0_0_20px_rgba(139,44,255,0.4)]"
                  >
                    Choose File
                  </button>
                  <small className="mt-3 text-[11px] text-slate-400">
                    Supports JPG, PNG, WEBP · Max size 10MB · Recommended: 4K (3840×2160)
                  </small>
                </>
              )}
            </div>

            {file && (
              <p className="text-xs font-medium text-cyan-300">
                {file.name} · {(file.size / (1024 * 1024)).toFixed(2)} MB
              </p>
            )}

            <div className="grid gap-4">
              <label className="grid gap-1.5 text-xs font-semibold text-slate-200">
                Wallpaper title
                <input
                  name="title"
                  required
                  maxLength={WALLPAPER_TITLE_MAX_LENGTH}
                  value={title}
                  onChange={(event) => handleTitleChange(event.target.value)}
                  placeholder="Give your wallpaper a name"
                  aria-describedby="title-counter"
                  className="rounded-xl border border-indigo-400/25 bg-[#030817]/80 px-4 py-3 text-sm font-normal text-white outline-none focus:border-purple-400"
                />
                <small id="title-counter" aria-live="polite" className="text-[11px] font-normal text-slate-400">
                  {title.length}/{WALLPAPER_TITLE_MAX_LENGTH} characters
                </small>
              </label>

              <label className="grid gap-1.5 text-xs font-semibold text-slate-200">
                <span>
                  Description <span className="font-normal text-slate-400">(optional)</span>
                </span>
                <textarea
                  name="description"
                  maxLength={WALLPAPER_DESCRIPTION_MAX_LENGTH}
                  value={description}
                  onChange={(event) => handleDescriptionChange(event.target.value)}
                  placeholder="Tell the community about your creation"
                  rows={3}
                  aria-describedby="description-counter"
                  className="rounded-xl border border-indigo-400/25 bg-[#030817]/80 px-4 py-3 text-sm font-normal text-white outline-none focus:border-purple-400"
                />
                <small id="description-counter" aria-live="polite" className="text-[11px] font-normal text-slate-400">
                  {description.length}/{WALLPAPER_DESCRIPTION_MAX_LENGTH} characters
                </small>
              </label>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="grid gap-1.5 text-xs font-semibold text-slate-200">
                  <span>
                    Style <span className="font-normal text-slate-400">(optional)</span>
                  </span>
                  <select
                    name="style"
                    value={style}
                    onChange={(event) => setStyle(event.target.value as ContentStyle | "")}
                    className="rounded-xl border border-indigo-400/25 bg-[#030817]/80 px-3.5 py-2.5 text-sm font-normal text-white outline-none focus:border-purple-400"
                  >
                    <option value="">Select a style</option>
                    {CONTENT_STYLES.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="grid gap-1.5 text-xs font-semibold text-slate-200">
                  <span>
                    Resolution <span className="font-normal text-slate-400">(optional)</span>
                  </span>
                  <select
                    name="resolution"
                    value={resolution}
                    onChange={(event) => setResolution(event.target.value)}
                    className="rounded-xl border border-indigo-400/25 bg-[#030817]/80 px-3.5 py-2.5 text-sm font-normal text-white outline-none focus:border-purple-400"
                  >
                    <option value="">Auto / unspecified</option>
                    <option value="3840x2160 (4K)">3840×2160 (4K)</option>
                    <option value="1440x3200 (QHD+)">1440×3200 (QHD+)</option>
                    <option value="1080x2400 (FHD+)">1080×2400 (FHD+)</option>
                    <option value="2560x1440 (2K)">2560×1440 (2K)</option>
                  </select>
                </label>
              </div>

              <label className="grid gap-1.5 text-xs font-semibold text-slate-200">
                <span>
                  Tags <span className="font-normal text-slate-400">(comma-separated, up to 10)</span>
                </span>
                <input
                  name="tags"
                  value={tags}
                  onChange={(event) => setTags(event.target.value)}
                  placeholder="amoled, minimal, nature"
                  maxLength={200}
                  className="rounded-xl border border-indigo-400/25 bg-[#030817]/80 px-4 py-2.5 text-sm font-normal text-white outline-none focus:border-purple-400"
                />
              </label>
            </div>

            {status && (
              <p
                className="rounded-xl border border-purple-400/35 bg-purple-500/15 px-4 py-3 text-xs text-purple-100"
                role="status"
              >
                {status}
              </p>
            )}

            <button
              type="submit"
              disabled={busy}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#852bff] to-[#ed16e9] px-6 py-3.5 text-sm font-bold text-white shadow-[0_0_26px_rgba(139,44,255,0.45)] transition hover:brightness-110 disabled:opacity-50"
            >
              <UploadCloud size={18} aria-hidden="true" />
              {busy ? "Submitting…" : "Submit for review"}
            </button>

            <p className="text-center text-[11px] text-slate-400">
              Your wallpaper will be reviewed before it appears publicly.
            </p>
          </form>

          <aside className="surface-card space-y-5 p-6">
            <h2 className="flex items-center gap-2 text-base font-bold text-white">
              <ShieldCheck size={18} className="text-cyan-300" aria-hidden="true" />
              Upload Guidelines
            </h2>

            <ul className="space-y-3 text-xs leading-6 text-slate-300">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 size={16} className="mt-1 shrink-0 text-purple-300" />
                High-quality images (minimum 1920×1080)
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 size={16} className="mt-1 shrink-0 text-purple-300" />
                Original content or proper licensing
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 size={16} className="mt-1 shrink-0 text-purple-300" />
                No sensitive or inappropriate content
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 size={16} className="mt-1 shrink-0 text-purple-300" />
                Clear, descriptive title and tags
              </li>
            </ul>

            <div className="grid grid-cols-3 gap-2 border-t border-indigo-400/20 pt-4 text-center text-[11px] text-slate-300">
              <div className="rounded-xl border border-indigo-400/20 bg-[#030817]/60 p-2.5">
                <UploadCloud size={15} className="mx-auto mb-1 text-cyan-300" />
                4K Quality
              </div>
              <div className="rounded-xl border border-indigo-400/20 bg-[#030817]/60 p-2.5">
                <Globe2 size={15} className="mx-auto mb-1 text-purple-300" />
                Global Reach
              </div>
              <div className="rounded-xl border border-indigo-400/20 bg-[#030817]/60 p-2.5">
                <Star size={15} className="mx-auto mb-1 text-pink-300" />
                Get Featured
              </div>
            </div>
          </aside>
        </div>
      </main>

      <WebFooter />
    </div>
  );
}

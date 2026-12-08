"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { BookmarkPlus, Flag, Heart } from "lucide-react";

type CollectionOption = {
  id: string;
  title: string;
};

type Props = {
  wallpaperId: string;
  initialFavorited: boolean;
  initialLikesCount: number;
  isSignedIn: boolean;
  collections: CollectionOption[];
};

export function WallpaperDetailActions({
  wallpaperId,
  initialFavorited,
  initialLikesCount,
  isSignedIn,
  collections: initialCollections,
}: Props) {
  const [favorited, setFavorited] = useState(initialFavorited);
  const [likesCount, setLikesCount] = useState(initialLikesCount);
  const [busyFavorite, setBusyFavorite] = useState(false);

  const [collections, setCollections] = useState<CollectionOption[]>(initialCollections);
  const [collectionOpen, setCollectionOpen] = useState(false);
  const [newCollectionTitle, setNewCollectionTitle] = useState("");
  const [collectionBusy, setCollectionBusy] = useState(false);

  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState("Inappropriate content");
  const [reportDetails, setReportDetails] = useState("");
  const [reportBusy, setReportBusy] = useState(false);

  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    void fetch(`/api/wallpapers/${wallpaperId}/view`, {
      method: "POST",
      credentials: "same-origin",
    }).catch(() => {});
  }, [wallpaperId]);

  async function toggleFavorite() {
    if (!isSignedIn || busyFavorite) return;
    setBusyFavorite(true);
    setFeedback("");

    try {
      const response = await fetch(
        favorited
          ? `/api/favorites?wallpaperId=${encodeURIComponent(wallpaperId)}`
          : "/api/favorites",
        {
          method: favorited ? "DELETE" : "POST",
          headers: favorited ? undefined : { "Content-Type": "application/json" },
          body: favorited ? undefined : JSON.stringify({ wallpaperId }),
          credentials: "same-origin",
        },
      );

      if (!response.ok) {
        const body = (await response.json().catch(() => ({}))) as { error?: string };
        throw new Error(body.error ?? "Unable to update favorite.");
      }

      setFavorited(!favorited);
      setLikesCount((count) => Math.max(0, count + (favorited ? -1 : 1)));
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : "Unable to update favorite.");
    } finally {
      setBusyFavorite(false);
    }
  }

  async function addToCollection(collectionId: string) {
    setCollectionBusy(true);
    setFeedback("");
    try {
      const res = await fetch(`/api/collections/${collectionId}/items`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ wallpaperId }),
        credentials: "same-origin",
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(body.error ?? "Unable to save to collection.");
      }
      setFeedback("Saved to collection.");
      setCollectionOpen(false);
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : "Unable to save to collection.");
    } finally {
      setCollectionBusy(false);
    }
  }

  async function createAndSaveCollection(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const title = newCollectionTitle.trim();
    if (!title || collectionBusy) return;
    setCollectionBusy(true);
    setFeedback("");

    try {
      const res = await fetch("/api/collections", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title }),
        credentials: "same-origin",
      });
      const json = (await res.json().catch(() => ({}))) as {
        error?: string;
        collection?: CollectionOption;
      };
      if (!res.ok || !json.collection) {
        throw new Error(json.error ?? "Unable to create collection.");
      }
      setCollections((prev) => [json.collection!, ...prev]);
      setNewCollectionTitle("");
      await addToCollection(json.collection.id);
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : "Unable to create collection.");
      setCollectionBusy(false);
    }
  }

  async function submitReport(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isSignedIn || reportBusy) return;
    setReportBusy(true);
    setFeedback("");

    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          wallpaperId,
          reason: reportReason,
          details: reportDetails.trim(),
        }),
        credentials: "same-origin",
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        throw new Error(json.error ?? "Unable to submit report.");
      }
      setReportOpen(false);
      setReportDetails("");
      setFeedback("Report submitted. Thank you for keeping Vignify safe.");
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : "Unable to submit report.");
    } finally {
      setReportBusy(false);
    }
  }

  return (
    <div className="mt-4 space-y-3">
      <div className="flex flex-wrap gap-2">
        {isSignedIn ? (
          <>
            <button
              type="button"
              onClick={toggleFavorite}
              disabled={busyFavorite}
              aria-pressed={favorited}
              className={`vignify-interactive flex-1 justify-center ${
                favorited ? "border-pink-400/70 bg-pink-500/20 text-pink-200" : ""
              }`}
            >
              <Heart
                size={16}
                fill={favorited ? "currentColor" : "none"}
                aria-hidden="true"
              />
              {favorited ? "Liked" : "Like"} ({likesCount.toLocaleString("en-IN")})
            </button>

            <button
              type="button"
              onClick={() => {
                setCollectionOpen((v) => !v);
                setReportOpen(false);
              }}
              className="vignify-interactive flex-1 justify-center"
            >
              <BookmarkPlus size={16} aria-hidden="true" />
              Save
            </button>

            <button
              type="button"
              onClick={() => {
                setReportOpen((v) => !v);
                setCollectionOpen(false);
              }}
              className="vignify-interactive"
              aria-label="Report wallpaper"
              title="Report wallpaper"
            >
              <Flag size={16} aria-hidden="true" />
            </button>
          </>
        ) : (
          <Link
            href={`/?auth=login&next=${encodeURIComponent(`/wallpapers/${wallpaperId}`)}`}
            className="vignify-interactive w-full justify-center"
          >
            <Heart size={16} aria-hidden="true" />
            Sign in to like &amp; save ({likesCount.toLocaleString("en-IN")})
          </Link>
        )}
      </div>

      {collectionOpen && isSignedIn && (
        <div className="rounded-xl border border-white/10 bg-black/30 p-4 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-white/60">
            Save to collection
          </p>

          {collections.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {collections.map((col) => (
                <button
                  key={col.id}
                  type="button"
                  disabled={collectionBusy}
                  onClick={() => void addToCollection(col.id)}
                  className="vignify-chip"
                >
                  + {col.title}
                </button>
              ))}
            </div>
          )}

          <form onSubmit={createAndSaveCollection} className="flex gap-2">
            <input
              type="text"
              value={newCollectionTitle}
              onChange={(e) => setNewCollectionTitle(e.target.value)}
              placeholder="New collection name..."
              maxLength={80}
              className="min-w-0 flex-1 rounded-lg border border-indigo-400/25 bg-[#030817] px-3 py-2 text-xs text-white outline-none focus:border-purple-400"
            />
            <button
              type="submit"
              disabled={collectionBusy || !newCollectionTitle.trim()}
              className="rounded-lg bg-gradient-to-r from-[#852bff] to-[#ed16e9] px-3 py-2 text-xs font-semibold text-white disabled:opacity-50"
            >
              Create
            </button>
          </form>
        </div>
      )}

      {reportOpen && isSignedIn && (
        <form
          onSubmit={submitReport}
          className="rounded-xl border border-rose-400/25 bg-rose-950/20 p-4 space-y-3"
        >
          <p className="text-xs font-semibold uppercase tracking-wider text-rose-300">
            Report wallpaper
          </p>
          <select
            value={reportReason}
            onChange={(e) => setReportReason(e.target.value)}
            className="w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-xs text-white outline-none"
          >
            <option value="Inappropriate content">Inappropriate content</option>
            <option value="Copyright or ownership issue">
              Copyright or ownership issue
            </option>
            <option value="Low quality or broken image">
              Low quality or broken image
            </option>
            <option value="Spam or misleading">Spam or misleading</option>
          </select>
          <textarea
            value={reportDetails}
            onChange={(e) => setReportDetails(e.target.value)}
            placeholder="Optional details..."
            maxLength={1000}
            rows={2}
            className="w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-xs text-white outline-none"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setReportOpen(false)}
              className="rounded-lg border border-white/15 px-3 py-1.5 text-xs text-white/70"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={reportBusy}
              className="rounded-lg bg-rose-500 px-3 py-1.5 text-xs font-semibold text-white"
            >
              {reportBusy ? "Submitting..." : "Submit report"}
            </button>
          </div>
        </form>
      )}

      {feedback && (
        <p className="text-xs text-[#00d9ff]" role="status">
          {feedback}
        </p>
      )}
    </div>
  );
}

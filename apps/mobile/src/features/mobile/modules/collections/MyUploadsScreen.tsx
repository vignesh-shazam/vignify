import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, Plus, RefreshCw, Trash2, Upload } from "lucide-react";
import type { UploadedContent } from "../../components/UploadContentFlow";
import {
  validateUploadDraftInput,
  type OwnedAssetCategory,
  type UnifiedOwnedAsset,
  type UploadDraftInput,
} from "../../core/domain/collectionsModels";
import {
  getSavedUploadDraft,
  persistUploadDraft,
} from "../../core/services/collectionsStorage";
import { fetchUnifiedOwnedLibrary } from "../../core/services/mobileCollectionsService";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";
import { MobileStatusView } from "../../shared/ui/MobileStatusView";
import { OwnedAssetRowCard } from "./OwnedAssetRowCard";

type MyUploadsScreenProps = {
  userId?: string | null;
  localUploads: readonly UploadedContent[];
  onBack: () => void;
  onLaunchUploadWizard: () => void;
  onSelectUploadedAsset: (asset: UnifiedOwnedAsset) => void;
};

const EMPTY_DRAFT: UploadDraftInput = {
  title: "",
  category: "Wallpaper",
  description: "",
  isFree: true,
  priceInr: 0,
};

export function MyUploadsScreen({
  userId = null,
  localUploads,
  onBack,
  onLaunchUploadWizard,
  onSelectUploadedAsset,
}: MyUploadsScreenProps) {
  const [uploads, setUploads] = useState<UnifiedOwnedAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [draftOpen, setDraftOpen] = useState(false);
  const [draft, setDraft] = useState<UploadDraftInput>(
    () => getSavedUploadDraft() ?? EMPTY_DRAFT,
  );
  const [submittingDraft, setSubmittingDraft] = useState(false);
  const [banner, setBanner] = useState<{
    tone: "success" | "warning" | "error";
    message: string;
  } | null>(null);

  const loadUploads = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      const res = await fetchUnifiedOwnedLibrary({ userId, localUploads });
      setUploads(res.items.filter((i) => i.source === "uploaded"));
      setLoading(false);
      setRefreshing(false);
    },
    [localUploads, userId],
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadUploads(false);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadUploads]);

  function updateDraft(patch: Partial<UploadDraftInput>) {
    setDraft((prev) => {
      const next = { ...prev, ...patch };
      persistUploadDraft(next);
      return next;
    });
  }

  function handleValidateAndContinueDraft() {
    if (submittingDraft) return;
    setSubmittingDraft(true);
    setBanner(null);

    const validation = validateUploadDraftInput(draft);
    if (!validation.valid) {
      setBanner({
        tone: "error",
        message: validation.error || "Invalid upload draft.",
      });
      setSubmittingDraft(false);
      return;
    }

    persistUploadDraft(draft);
    setBanner({
      tone: "success",
      message: `Draft "${draft.title.trim()}" validated and saved. Attach your media file in Upload Studio.`,
    });
    setSubmittingDraft(false);
    onLaunchUploadWizard();
  }

  function handleDiscardDraft() {
    persistUploadDraft(null);
    setDraft(EMPTY_DRAFT);
    setDraftOpen(false);
    setBanner({ tone: "warning", message: "Cleared saved upload draft." });
  }

  return (
    <section className="mobile-content" aria-label="My uploads">
      <div className="flex flex-col gap-4 pb-6">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onBack}
              aria-label="Go back"
              className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border"
              style={{
                borderColor: "var(--mobile-border)",
                background: "var(--mobile-surface)",
              }}
            >
              <ArrowLeft size={19} />
            </button>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight">
                My Uploads
              </h1>
              <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
                Published creations & drafts ({uploads.length})
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void loadUploads(true)}
            aria-label="Refresh uploads"
            className="grid h-10 w-10 place-items-center rounded-xl border"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-surface)",
            }}
          >
            <RefreshCw
              size={17}
              className={refreshing ? "vm-spin" : undefined}
            />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <MobileButton
            variant="primary"
            fullWidth
            onClick={onLaunchUploadWizard}
          >
            <Plus size={16} />
            Upload New
          </MobileButton>
          <MobileButton
            variant="secondary"
            fullWidth
            onClick={() => setDraftOpen((prev) => !prev)}
          >
            <Upload size={16} />
            {draft.title.trim() ? "Resume Draft" : "Prepare Draft"}
          </MobileButton>
        </div>

        {banner && (
          <MobileFeedbackBanner tone={banner.tone} message={banner.message} />
        )}

        {draftOpen && (
          <div
            className="space-y-3 rounded-2xl border p-4 text-xs"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-surface)",
            }}
          >
            <div className="flex items-center justify-between">
              <strong className="text-sm font-extrabold">
                Creator Upload Draft
              </strong>
              <button
                type="button"
                onClick={handleDiscardDraft}
                aria-label="Clear draft"
                className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-300"
              >
                <Trash2 size={12} />
                Clear
              </button>
            </div>

            <input
              type="text"
              value={draft.title}
              onChange={(e) => updateDraft({ title: e.target.value })}
              placeholder="Title (2–80 characters)"
              className="w-full rounded-xl border bg-transparent px-3 py-2 font-semibold"
              style={{ borderColor: "var(--mobile-border)" }}
            />

            <select
              value={draft.category}
              onChange={(e) =>
                updateDraft({
                  category: e.target.value as Exclude<OwnedAssetCategory, "All">,
                })
              }
              aria-label="Draft category"
              className="w-full rounded-xl border bg-slate-950 px-3 py-2 font-semibold text-white"
              style={{ borderColor: "var(--mobile-border)" }}
            >
              {(
                [
                  "Wallpaper",
                  "Theme",
                  "Icons",
                  "Ringtone",
                  "Widget",
                  "Live Wallpaper",
                  "Controls",
                ] as const
              ).map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <textarea
              rows={2}
              value={draft.description}
              onChange={(e) => updateDraft({ description: e.target.value })}
              placeholder="Description (up to 500 characters)..."
              className="w-full rounded-xl border bg-transparent p-2.5"
              style={{ borderColor: "var(--mobile-border)" }}
            />

            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() =>
                  updateDraft({
                    isFree: !draft.isFree,
                    priceInr: !draft.isFree ? 0 : 49,
                  })
                }
                className="rounded-xl border px-3 py-1.5 font-bold"
                style={{ borderColor: "var(--mobile-border)" }}
              >
                {draft.isFree ? "Tier: Free" : "Tier: Paid (INR)"}
              </button>
              {!draft.isFree && (
                <input
                  type="number"
                  min={9}
                  max={9999}
                  value={draft.priceInr}
                  onChange={(e) =>
                    updateDraft({ priceInr: Number(e.target.value) })
                  }
                  aria-label="Price in INR"
                  className="w-24 rounded-xl border bg-transparent px-2 py-1.5 text-right font-bold"
                  style={{ borderColor: "var(--mobile-border)" }}
                />
              )}
            </div>

            <MobileButton
              variant="primary"
              fullWidth
              disabled={submittingDraft}
              onClick={handleValidateAndContinueDraft}
            >
              {submittingDraft ? "Validating..." : "Save Draft & Attach File"}
            </MobileButton>
          </div>
        )}

        {loading ? (
          <div className="flex flex-col gap-2.5" aria-busy="true">
            <div className="vm-skeleton h-20 w-full rounded-2xl" />
            <div className="vm-skeleton h-20 w-full rounded-2xl" />
          </div>
        ) : uploads.length === 0 ? (
          <MobileStatusView
            kind="empty"
            title="No uploads yet"
            description="Publish wallpapers, themes, icons, ringtones, widgets, live loops, or control packs."
            primaryActionLabel="Upload Your First Pack"
            onPrimaryAction={onLaunchUploadWizard}
          />
        ) : (
          <div className="flex flex-col gap-2.5">
            {uploads.map((asset) => (
              <OwnedAssetRowCard
                key={asset.id}
                asset={asset}
                onSelect={onSelectUploadedAsset}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

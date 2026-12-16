import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  FileUp,
  Heart,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import {
  CREATOR_SPECIALTY_OPTIONS,
  validateCreatorUploadFormInput,
  type CreatorProfileRecord,
  type CreatorSpecialtyFilter,
  type CreatorUploadAsset,
  type CreatorUploadDraft,
} from "../../core/domain/creatorModels";
import {
  getSavedCreatorUploadDraft,
  saveCreatorUploadDraft,
} from "../../core/services/creatorStorage";
import {
  fetchCreatorProfileByIdentifier,
  formatCreatorCount,
} from "../../core/services/mobileCreatorService";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";
import { MobileStatusView } from "../../shared/ui/MobileStatusView";

type CreatorUploadsScreenProps = {
  creator?: CreatorProfileRecord | null;
  initialUploads?: CreatorUploadAsset[];
  isAuthenticated: boolean;
  onBack: () => void;
  onRequireAuth: (message: string) => void;
  onLaunchUploadWizard: () => void;
  onSelectUploadAsset: (asset: CreatorUploadAsset) => void;
};

const EMPTY_DRAFT: CreatorUploadDraft = {
  title: "",
  category: "Wallpapers",
  description: "",
  isFree: true,
  priceInr: 0,
};

const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;

export function CreatorUploadsScreen({
  creator = null,
  initialUploads = [],
  isAuthenticated,
  onBack,
  onRequireAuth,
  onLaunchUploadWizard,
  onSelectUploadAsset,
}: CreatorUploadsScreenProps) {
  const [uploads, setUploads] = useState<CreatorUploadAsset[]>(initialUploads);
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [loading, setLoading] = useState(
    Boolean(creator && initialUploads.length === 0),
  );
  const [studioOpen, setStudioOpen] = useState(!creator);
  const [draft, setDraft] = useState<CreatorUploadDraft>(
    () => getSavedCreatorUploadDraft() ?? EMPTY_DRAFT,
  );
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [completedTitle, setCompletedTitle] = useState<string | null>(null);
  const [banner, setBanner] = useState<{
    tone: "error" | "warning" | "success" | "info";
    message: string;
  } | null>(null);

  const progressTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!creator || initialUploads.length > 0) return;
    const timer = window.setTimeout(() => {
      void fetchCreatorProfileByIdentifier({
        creatorIdOrHandle: creator.slug || creator.id,
        fallbackRecord: creator,
      }).then((res) => {
        setUploads(res.uploads);
        setLoading(false);
      });
    }, 0);
    return () => window.clearTimeout(timer);
  }, [creator, initialUploads.length]);

  useEffect(() => {
    return () => {
      if (progressTimerRef.current !== null) {
        window.clearInterval(progressTimerRef.current);
      }
    };
  }, []);

  const availableCategories = useMemo(() => {
    const unique = Array.from(new Set(uploads.map((item) => item.assetType)));
    return ["All", ...unique];
  }, [uploads]);

  const filteredUploads = useMemo(() => {
    if (categoryFilter === "All") return uploads;
    return uploads.filter((item) => item.assetType === categoryFilter);
  }, [categoryFilter, uploads]);

  function updateDraft(patch: Partial<CreatorUploadDraft>) {
    setDraft((prev) => {
      const next = { ...prev, ...patch };
      saveCreatorUploadDraft(next);
      return next;
    });
  }

  function handleFileChange(file: File | null) {
    if (!file) {
      setSelectedFile(null);
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      setBanner({
        tone: "error",
        message: "Selected file exceeds the 25 MB mobile upload limit.",
      });
      return;
    }
    setBanner(null);
    setSelectedFile(file);
  }

  function handleCancelStaging() {
    if (progressTimerRef.current !== null) {
      window.clearInterval(progressTimerRef.current);
      progressTimerRef.current = null;
    }
    setSubmitting(false);
    setUploadProgress(0);
    setBanner({
      tone: "warning",
      message: "Upload staging canceled. Your form draft has been preserved.",
    });
  }

  function handleSubmitDraft() {
    if (submitting) return;
    if (!isAuthenticated) {
      onRequireAuth("Sign in to upload creations as a Vignify creator.");
      return;
    }

    const validation = validateCreatorUploadFormInput(draft);
    if (!validation.valid) {
      setBanner({
        tone: "error",
        message: validation.error || "Please complete the upload form fields.",
      });
      return;
    }

    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      setBanner({
        tone: "warning",
        message: "Offline — your draft is saved locally. Retry when online.",
      });
      return;
    }

    setBanner(null);
    setCompletedTitle(null);
    setSubmitting(true);
    setUploadProgress(15);

    progressTimerRef.current = window.setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 100) {
          if (progressTimerRef.current !== null) {
            window.clearInterval(progressTimerRef.current);
            progressTimerRef.current = null;
          }
          saveCreatorUploadDraft(draft);
          setSubmitting(false);
          setCompletedTitle(draft.title.trim());
          setBanner({
            tone: "success",
            message: `"${draft.title.trim()}" validated (${selectedFile ? selectedFile.name : "draft ready"}). Continue in Upload Studio to attach/publish media.`,
          });
          return 100;
        }
        return Math.min(100, prev + 35);
      });
    }, 180);
  }

  function handleDiscardDraft() {
    saveCreatorUploadDraft(null);
    setDraft(EMPTY_DRAFT);
    setSelectedFile(null);
    setCompletedTitle(null);
    setUploadProgress(0);
    setBanner({ tone: "info", message: "Cleared creator upload draft." });
  }

  const uploadCategoryChoices = CREATOR_SPECIALTY_OPTIONS.filter(
    (s): s is Exclude<CreatorSpecialtyFilter, "All"> => s !== "All",
  );

  return (
    <section className="mobile-content" aria-label="Creator Uploads">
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
                {creator ? `${creator.displayName} Uploads` : "Creator Uploads"}
              </h1>
              <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
                {uploads.length} published items & upload workspace
              </p>
            </div>
          </div>

          <MobileButton
            variant={studioOpen ? "secondary" : "primary"}
            onClick={() => setStudioOpen((prev) => !prev)}
          >
            <Upload size={15} />
            <span>{studioOpen ? "Hide Form" : "New Upload"}</span>
          </MobileButton>
        </div>

        {banner && (
          <MobileFeedbackBanner tone={banner.tone} message={banner.message} />
        )}

        {studioOpen && (
          <div
            className="mobile-card flex flex-col gap-3 p-4"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-surface)",
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold">Prepare Creator Submission</h2>
              <button
                type="button"
                onClick={handleDiscardDraft}
                className="inline-flex items-center gap-1 text-xs font-semibold text-rose-400"
              >
                <Trash2 size={13} />
                Discard Draft
              </button>
            </div>

            <label className="flex flex-col gap-1 text-xs font-semibold">
              <span>Creation Title</span>
              <input
                type="text"
                value={draft.title}
                onChange={(e) => updateDraft({ title: e.target.value })}
                placeholder="e.g., Cyber Horizon AMOLED Pack"
                className="rounded-xl border px-3 py-2 text-sm outline-none"
                style={{
                  borderColor: "var(--mobile-border)",
                  background: "var(--mobile-surface-strong)",
                }}
              />
            </label>

            <div className="flex flex-col gap-1.5 text-xs font-semibold">
              <span>Category</span>
              <div className="flex flex-wrap gap-1.5">
                {uploadCategoryChoices.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => updateDraft({ category: cat })}
                    className={`mobile-pill ${draft.category === cat ? "mobile-pill-active" : ""}`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex flex-col gap-1 text-xs font-semibold">
              <span>Description</span>
              <textarea
                rows={3}
                value={draft.description}
                onChange={(e) => updateDraft({ description: e.target.value })}
                placeholder="Describe colors, supported devices, and pack contents..."
                className="rounded-xl border px-3 py-2 text-sm outline-none"
                style={{
                  borderColor: "var(--mobile-border)",
                  background: "var(--mobile-surface-strong)",
                }}
              />
            </label>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => updateDraft({ isFree: true, priceInr: 0 })}
                className={`mobile-pill ${draft.isFree ? "mobile-pill-active" : ""}`}
              >
                Free Release
              </button>
              <button
                type="button"
                onClick={() =>
                  updateDraft({
                    isFree: false,
                    priceInr: draft.priceInr >= 9 ? draft.priceInr : 49,
                  })
                }
                className={`mobile-pill ${!draft.isFree ? "mobile-pill-active" : ""}`}
              >
                Premium (INR)
              </button>
              {!draft.isFree && (
                <input
                  type="number"
                  min={9}
                  max={9999}
                  value={draft.priceInr}
                  onChange={(e) =>
                    updateDraft({ priceInr: Number(e.target.value) || 0 })
                  }
                  aria-label="Price in INR"
                  className="w-24 rounded-xl border px-2.5 py-1.5 text-sm outline-none"
                  style={{
                    borderColor: "var(--mobile-border)",
                    background: "var(--mobile-surface-strong)",
                  }}
                />
              )}
            </div>

            <label
              className="flex cursor-pointer items-center justify-between gap-2 rounded-xl border border-dashed px-3 py-2.5 text-xs"
              style={{
                borderColor: "var(--mobile-border)",
                background: "var(--mobile-surface-strong)",
              }}
            >
              <span className="inline-flex items-center gap-2 truncate font-medium">
                <FileUp size={15} className="text-violet-400" />
                {selectedFile
                  ? `${selectedFile.name} (${Math.max(1, Math.round(selectedFile.size / 1024))} KB)`
                  : "Optional: attach preview package (<= 25 MB)"}
              </span>
              <input
                type="file"
                className="sr-only"
                accept="image/*,audio/*,.zip,.json"
                onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
              />
            </label>

            {submitting && (
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span>Validating & staging package...</span>
                  <span className="font-bold">{uploadProgress}%</span>
                </div>
                <div
                  className="h-2 w-full overflow-hidden rounded-full"
                  style={{ background: "var(--mobile-surface-strong)" }}
                >
                  <div
                    className="h-full rounded-full bg-violet-500 transition-all"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              <MobileButton
                variant="primary"
                busy={submitting}
                disabled={submitting}
                onClick={handleSubmitDraft}
                className="flex-1"
              >
                <CheckCircle2 size={15} />
                <span>{completedTitle ? "Re-validate & Stage" : "Save & Stage"}</span>
              </MobileButton>

              {submitting ? (
                <MobileButton variant="danger" onClick={handleCancelStaging}>
                  <X size={15} />
                  <span>Cancel</span>
                </MobileButton>
              ) : (
                <MobileButton
                  variant="secondary"
                  onClick={onLaunchUploadWizard}
                >
                  <Upload size={15} />
                  <span>Open Full Studio</span>
                </MobileButton>
              )}
            </div>
          </div>
        )}

        {loading ? (
          <MobileStatusView
            kind="loading"
            title="Loading Creator Uploads"
            description="Fetching published items..."
          />
        ) : uploads.length === 0 ? (
          <MobileStatusView
            kind="empty"
            title="No published creations listed"
            description="Submit your first wallpaper, theme, icon pack, or ringtone using the Upload Studio above."
            primaryActionLabel="Open Full Studio"
            onPrimaryAction={onLaunchUploadWizard}
          />
        ) : (
          <div className="flex flex-col gap-3">
            {availableCategories.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {availableCategories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    className={`mobile-pill shrink-0 ${
                      categoryFilter === cat ? "mobile-pill-active" : ""
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              {filteredUploads.map((asset) => (
                <button
                  key={asset.id}
                  type="button"
                  onClick={() => onSelectUploadAsset(asset)}
                  className="mobile-card overflow-hidden p-0 text-left"
                  style={{
                    borderColor: "var(--mobile-border)",
                    background: "var(--mobile-surface)",
                  }}
                >
                  <div className="relative h-32 w-full">
                    <img
                      src={asset.imageUrl}
                      alt={asset.title}
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute right-2 top-2 rounded-full bg-black/70 px-2 py-0.5 text-[10px] font-bold text-white">
                      {asset.isFree ? "Free" : `₹${asset.priceInr}`}
                    </span>
                  </div>
                  <div className="p-2.5">
                    <div className="truncate text-xs font-bold">
                      {asset.title}
                    </div>
                    <div
                      className="mt-1 flex items-center justify-between text-[11px]"
                      style={{ color: "var(--mobile-muted)" }}
                    >
                      <span>{asset.assetType}</span>
                      <span className="inline-flex items-center gap-2">
                        <span className="inline-flex items-center gap-0.5">
                          <Heart size={10} />
                          {formatCreatorCount(asset.likesCount)}
                        </span>
                        <span className="inline-flex items-center gap-0.5">
                          <Download size={10} />
                          {formatCreatorCount(asset.downloadsCount)}
                        </span>
                      </span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

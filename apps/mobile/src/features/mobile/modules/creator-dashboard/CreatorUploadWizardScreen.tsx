import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  FileUp,
  Save,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import {
  CREATOR_UPLOAD_CATEGORIES,
  MAX_PACK_UPLOAD_BYTES,
  MAX_WALLPAPER_UPLOAD_BYTES,
  type CreatorContentSubmissionInput,
  type CreatorSubmissionRecord,
} from "../../core/domain/creatorDashboardModels";
import {
  getSavedCreatorWizardDraft,
  saveCreatorWizardDraft,
} from "../../core/services/creatorDashboardStorage";
import { submitCreatorDashboardUpload } from "../../core/services/mobileCreatorDashboardService";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";

type CreatorUploadWizardScreenProps = {
  userId?: string | null;
  isAuthenticated: boolean;
  onBack: () => void;
  onRequireAuth: (message: string) => void;
  onOpenSubmissionDetails: (record: CreatorSubmissionRecord) => void;
  onOpenSubmissionPreview: (record: CreatorSubmissionRecord) => void;
};

const EMPTY_WIZARD_DRAFT: CreatorContentSubmissionInput = {
  category: "Wallpaper",
  title: "",
  description: "",
  style: "Minimal",
  tags: ["Minimal"],
  isFree: true,
  priceInr: 0,
};

const QUICK_TAGS = ["Minimal", "Dark", "AMOLED", "Neon", "Nature", "4K", "Glass"];

export function CreatorUploadWizardScreen({
  userId = null,
  isAuthenticated,
  onBack,
  onRequireAuth,
  onOpenSubmissionDetails,
  onOpenSubmissionPreview,
}: CreatorUploadWizardScreenProps) {
  const [form, setForm] = useState<CreatorContentSubmissionInput>(
    () => getSavedCreatorWizardDraft() ?? EMPTY_WIZARD_DRAFT,
  );
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submittedRecord, setSubmittedRecord] =
    useState<CreatorSubmissionRecord | null>(null);
  const [banner, setBanner] = useState<{
    tone: "error" | "warning" | "success" | "info";
    message: string;
  } | null>(null);

  const canceledRef = useRef(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearInterval(timerRef.current);
    };
  }, []);

  function updateForm(patch: Partial<CreatorContentSubmissionInput>) {
    setForm((prev) => {
      const next = { ...prev, ...patch };
      saveCreatorWizardDraft(next);
      return next;
    });
  }

  function handleToggleTag(tag: string) {
    const exists = form.tags.includes(tag);
    const nextTags = exists
      ? form.tags.filter((t) => t !== tag)
      : [...form.tags, tag].slice(0, 10);
    updateForm({ tags: nextTags, style: nextTags[0] || form.style });
  }

  function handleFileSelected(picked: File | null) {
    if (!picked) {
      setFile(null);
      return;
    }
    const maxBytes =
      form.category === "Wallpaper"
        ? MAX_WALLPAPER_UPLOAD_BYTES
        : MAX_PACK_UPLOAD_BYTES;
    if (picked.size > maxBytes) {
      const maxMb = Math.round(maxBytes / (1024 * 1024));
      setBanner({
        tone: "error",
        message: `File exceeds the ${maxMb} MB limit for ${form.category}.`,
      });
      return;
    }
    setBanner(null);
    setFile(picked);
  }

  function handleCancelUpload() {
    canceledRef.current = true;
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setSubmitting(false);
    setProgress(0);
    setBanner({
      tone: "warning",
      message: "Upload canceled. Your form details and draft remain saved.",
    });
  }

  function handleDiscardDraft() {
    saveCreatorWizardDraft(null);
    setForm(EMPTY_WIZARD_DRAFT);
    setFile(null);
    setSubmittedRecord(null);
    setProgress(0);
    setBanner({ tone: "info", message: "Cleared upload wizard draft." });
  }

  async function runSubmission(saveAsDraft: boolean) {
    if (submitting) return;
    if (!saveAsDraft && !isAuthenticated) {
      saveCreatorWizardDraft(form);
      onRequireAuth(
        "Sign in to submit your creation for review. Your draft has been saved.",
      );
      return;
    }

    canceledRef.current = false;
    setBanner(null);
    setSubmittedRecord(null);
    setSubmitting(true);
    setProgress(20);

    timerRef.current = window.setInterval(() => {
      setProgress((prev) => (prev < 80 ? prev + 20 : prev));
    }, 150);

    const res = await submitCreatorDashboardUpload({
      userId,
      input: form,
      file,
      saveAsDraft,
    });

    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }

    if (canceledRef.current) return;

    if (!res.ok) {
      saveCreatorWizardDraft(form);
      setProgress(0);
      setSubmitting(false);
      setBanner({ tone: "error", message: res.message });
      return;
    }

    setProgress(100);
    setSubmitting(false);
    if (!saveAsDraft) {
      saveCreatorWizardDraft(null);
    }
    if (res.record) {
      setSubmittedRecord(res.record);
    }
    setBanner({ tone: "success", message: res.message });
  }

  return (
    <section className="mobile-content" aria-label="Upload Content Wizard">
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
                Upload Content
              </h1>
              <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
                Creator submission wizard & draft studio
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleDiscardDraft}
            aria-label="Discard upload draft"
            className="inline-flex h-10 items-center gap-1 rounded-xl border px-3 text-xs font-semibold text-rose-400"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-surface)",
            }}
          >
            <Trash2 size={14} />
            <span>Reset</span>
          </button>
        </div>

        {banner && (
          <MobileFeedbackBanner tone={banner.tone} message={banner.message} />
        )}

        {submittedRecord && (
          <div
            className="mobile-card flex flex-col gap-3 p-4"
            style={{
              borderColor: "rgba(16, 185, 129, 0.45)",
              background: "rgba(16, 185, 129, 0.08)",
            }}
          >
            <div className="flex items-center gap-2 text-sm font-bold text-emerald-300">
              <CheckCircle2 size={18} />
              <span>{submittedRecord.title} ({submittedRecord.status})</span>
            </div>
            <div className="flex flex-wrap gap-2">
              <MobileButton
                variant="primary"
                onClick={() => onOpenSubmissionDetails(submittedRecord)}
              >
                <span>Open Upload Details</span>
              </MobileButton>
              <MobileButton
                variant="secondary"
                onClick={() => onOpenSubmissionPreview(submittedRecord)}
              >
                <Eye size={15} />
                <span>Preview</span>
              </MobileButton>
            </div>
          </div>
        )}

        <div
          className="mobile-card flex flex-col gap-3.5 p-4"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          <div className="flex flex-col gap-1.5 text-xs font-semibold">
            <span>Asset Category</span>
            <div className="flex flex-wrap gap-1.5">
              {CREATOR_UPLOAD_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => updateForm({ category: cat })}
                  className={`mobile-pill ${
                    form.category === cat ? "mobile-pill-active" : ""
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <label className="flex flex-col gap-1 text-xs font-semibold">
            <span>Title (2–80 characters)</span>
            <input
              type="text"
              value={form.title}
              onChange={(e) => updateForm({ title: e.target.value })}
              placeholder="e.g., Sunset Peaks HyperOS Edition"
              className="rounded-xl border px-3 py-2 text-sm outline-none"
              style={{
                borderColor: "var(--mobile-border)",
                background: "var(--mobile-surface-strong)",
              }}
            />
          </label>

          <label className="flex flex-col gap-1 text-xs font-semibold">
            <span>Description (max 500 chars)</span>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => updateForm({ description: e.target.value })}
              placeholder="Describe resolution, pack features, and device notes..."
              className="rounded-xl border px-3 py-2 text-sm outline-none"
              style={{
                borderColor: "var(--mobile-border)",
                background: "var(--mobile-surface-strong)",
              }}
            />
          </label>

          <div className="flex flex-col gap-1.5 text-xs font-semibold">
            <span>Style Tags (up to 10)</span>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_TAGS.map((tag) => {
                const active = form.tags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => handleToggleTag(tag)}
                    className={`mobile-pill ${active ? "mobile-pill-active" : ""}`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => updateForm({ isFree: true, priceInr: 0 })}
              className={`mobile-pill ${form.isFree ? "mobile-pill-active" : ""}`}
            >
              Free
            </button>
            <button
              type="button"
              onClick={() =>
                updateForm({
                  isFree: false,
                  priceInr: form.priceInr >= 9 ? form.priceInr : 49,
                })
              }
              className={`mobile-pill ${!form.isFree ? "mobile-pill-active" : ""}`}
            >
              Premium (₹9–₹9,999)
            </button>
            {!form.isFree && (
              <input
                type="number"
                min={9}
                max={9999}
                value={form.priceInr}
                onChange={(e) =>
                  updateForm({ priceInr: Number(e.target.value) || 0 })
                }
                aria-label="Premium price INR"
                className="w-24 rounded-xl border px-2.5 py-1.5 text-sm outline-none"
                style={{
                  borderColor: "var(--mobile-border)",
                  background: "var(--mobile-surface-strong)",
                }}
              />
            )}
          </div>

          <label
            className="flex cursor-pointer items-center justify-between gap-2 rounded-xl border border-dashed px-3 py-3 text-xs"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-surface-strong)",
            }}
          >
            <span className="inline-flex items-center gap-2 truncate font-medium">
              <FileUp size={16} className="text-violet-400" />
              {file
                ? `${file.name} (${Math.max(1, Math.round(file.size / 1024))} KB)`
                : form.category === "Wallpaper"
                  ? "Select image file (JPG, PNG, WEBP, AVIF · max 10 MB)"
                  : `Attach ${form.category} package (ZIP, JSON, audio/image · max 25 MB)`}
            </span>
            <input
              type="file"
              className="sr-only"
              accept={
                form.category === "Wallpaper"
                  ? "image/jpeg,image/png,image/webp,image/avif"
                  : "image/*,audio/*,.zip,.json"
              }
              onChange={(e) => handleFileSelected(e.target.files?.[0] ?? null)}
            />
          </label>

          {submitting && (
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between text-xs">
                <span>Uploading & validating metadata...</span>
                <span className="font-bold">{progress}%</span>
              </div>
              <div
                className="h-2 w-full overflow-hidden rounded-full"
                style={{ background: "var(--mobile-surface-strong)" }}
              >
                <div
                  className="h-full rounded-full bg-violet-500 transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-2 pt-1">
            <MobileButton
              variant="primary"
              busy={submitting}
              disabled={submitting}
              onClick={() => void runSubmission(false)}
              className="flex-1"
            >
              <Upload size={15} />
              <span>Submit for Review</span>
            </MobileButton>

            {submitting ? (
              <MobileButton variant="danger" onClick={handleCancelUpload}>
                <X size={15} />
                <span>Cancel</span>
              </MobileButton>
            ) : (
              <MobileButton
                variant="secondary"
                onClick={() => void runSubmission(true)}
              >
                <Save size={15} />
                <span>Save Draft</span>
              </MobileButton>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

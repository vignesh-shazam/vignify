import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  BarChart3,
  CheckCircle2,
  Download,
  Eye,
  Heart,
  RefreshCw,
  ShieldAlert,
  Trash2,
} from "lucide-react";
import type { UploadedContent } from "../../components/UploadContentFlow";
import type {
  CreatorContentEditInput,
  CreatorSubmissionRecord,
} from "../../core/domain/creatorDashboardModels";
import {
  deleteCreatorSubmission,
  fetchCreatorSubmissionById,
  updateCreatorSubmissionDetails,
} from "../../core/services/mobileCreatorDashboardService";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";
import { MobileStatusView } from "../../shared/ui/MobileStatusView";

type CreatorUploadDetailScreenProps = {
  submissionId: string;
  initialRecord?: CreatorSubmissionRecord | null;
  userId?: string | null;
  localUploads: readonly UploadedContent[];
  onBack: () => void;
  onOpenPreview: (record: CreatorSubmissionRecord) => void;
  onOpenPerformance: () => void;
  onDeleted: () => void;
};

export function CreatorUploadDetailScreen({
  submissionId,
  initialRecord = null,
  userId = null,
  localUploads,
  onBack,
  onOpenPreview,
  onOpenPerformance,
  onDeleted,
}: CreatorUploadDetailScreenProps) {
  const [record, setRecord] = useState<CreatorSubmissionRecord | null>(
    initialRecord,
  );
  const [edit, setEdit] = useState<CreatorContentEditInput>(() => ({
    title: initialRecord?.title || "",
    description: initialRecord?.description || "",
    style: initialRecord?.style || "Minimal",
    isFree: initialRecord?.isFree ?? true,
    priceInr: initialRecord?.priceInr ?? 0,
  }));
  const [loading, setLoading] = useState(!initialRecord);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [banner, setBanner] = useState<{
    tone: "error" | "warning" | "success" | "info";
    message: string;
  } | null>(null);

  const loadRecord = useCallback(async () => {
    setLoading(true);
    const res = await fetchCreatorSubmissionById({
      id: submissionId,
      userId,
      localUploads,
    });
    const resolved = res.item ?? initialRecord;
    setRecord(resolved);
    if (resolved) {
      setEdit({
        title: resolved.title,
        description: resolved.description,
        style: resolved.style,
        isFree: resolved.isFree,
        priceInr: resolved.priceInr,
      });
    }
    setLoading(false);
  }, [initialRecord, localUploads, submissionId, userId]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadRecord();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadRecord]);

  async function handleSave(resubmit = false) {
    if (!record || saving) return;
    setSaving(true);
    setBanner(null);

    const res = await updateCreatorSubmissionDetails({
      record,
      edit,
      resubmit,
    });

    if (!res.ok) {
      setBanner({ tone: "error", message: res.message });
      setSaving(false);
      return;
    }

    if (res.record) setRecord(res.record);
    setBanner({ tone: "success", message: res.message });
    setSaving(false);
  }

  async function handleDelete() {
    if (!record || saving) return;
    setSaving(true);
    const res = await deleteCreatorSubmission({ record, userId });
    if (!res.ok) {
      setBanner({ tone: "error", message: res.message });
      setSaving(false);
      return;
    }
    setSaving(false);
    onDeleted();
  }

  if (loading && !record) {
    return (
      <section className="mobile-content" aria-label="Upload Details">
        <div className="flex flex-col gap-4 pb-6">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onBack}
              aria-label="Go back"
              className="grid h-11 w-11 place-items-center rounded-2xl border"
              style={{
                borderColor: "var(--mobile-border)",
                background: "var(--mobile-surface)",
              }}
            >
              <ArrowLeft size={19} />
            </button>
            <h1 className="text-xl font-extrabold">Upload Details</h1>
          </div>
          <MobileStatusView
            kind="loading"
            title="Loading Upload Details"
            description="Fetching metadata and moderation status..."
          />
        </div>
      </section>
    );
  }

  if (!record) {
    return (
      <section className="mobile-content" aria-label="Upload Details">
        <div className="flex flex-col gap-4 pb-6">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onBack}
              aria-label="Go back"
              className="grid h-11 w-11 place-items-center rounded-2xl border"
              style={{
                borderColor: "var(--mobile-border)",
                background: "var(--mobile-surface)",
              }}
            >
              <ArrowLeft size={19} />
            </button>
            <h1 className="text-xl font-extrabold">Upload Not Found</h1>
          </div>
          <MobileStatusView
            kind="empty"
            title="Upload record unavailable"
            description="This upload may have been deleted or belongs to another account."
            primaryActionLabel="Back"
            onPrimaryAction={onBack}
          />
        </div>
      </section>
    );
  }

  return (
    <section className="mobile-content" aria-label="Upload Details">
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
            <div className="min-w-0">
              <h1 className="truncate text-lg font-extrabold tracking-tight">
                {record.title}
              </h1>
              <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
                {record.category} · Status: {record.status.toUpperCase()}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenPreview(record)}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-surface)",
            }}
          >
            <Eye size={14} />
            <span>Preview</span>
          </button>
        </div>

        <div
          className="mobile-card overflow-hidden p-0"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          <img
            src={record.imageUrl}
            alt={record.title}
            className="h-44 w-full object-cover"
          />
          <div className="grid grid-cols-3 gap-2 p-3 text-center text-xs">
            <div>
              <div className="inline-flex items-center gap-1 font-extrabold">
                <Eye size={13} className="text-cyan-400" />
                {record.viewsCount}
              </div>
              <div style={{ color: "var(--mobile-muted)" }}>Views</div>
            </div>
            <div>
              <div className="inline-flex items-center gap-1 font-extrabold">
                <Download size={13} className="text-emerald-400" />
                {record.downloadsCount}
              </div>
              <div style={{ color: "var(--mobile-muted)" }}>Downloads</div>
            </div>
            <div>
              <div className="inline-flex items-center gap-1 font-extrabold">
                <Heart size={13} className="text-rose-400" />
                {record.likesCount}
              </div>
              <div style={{ color: "var(--mobile-muted)" }}>Likes</div>
            </div>
          </div>
        </div>

        {record.status === "rejected" && (
          <div
            className="mobile-card flex items-start gap-2.5 p-3.5 text-xs"
            style={{
              borderColor: "rgba(244, 63, 94, 0.45)",
              background: "rgba(244, 63, 94, 0.10)",
            }}
          >
            <ShieldAlert size={17} className="mt-0.5 shrink-0 text-rose-300" />
            <div>
              <div className="font-bold text-rose-200">Moderation Feedback</div>
              <p className="mt-0.5 text-rose-200/80">
                {record.rejectionReason ||
                  "Update metadata/resolution guidelines and click Resubmit for Review below."}
              </p>
            </div>
          </div>
        )}

        {banner && (
          <MobileFeedbackBanner tone={banner.tone} message={banner.message} />
        )}

        <div
          className="mobile-card flex flex-col gap-3 p-4"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          <h2 className="text-sm font-bold">Edit Submission Metadata</h2>

          <label className="flex flex-col gap-1 text-xs font-semibold">
            <span>Title</span>
            <input
              type="text"
              value={edit.title}
              onChange={(e) =>
                setEdit((prev) => ({ ...prev, title: e.target.value }))
              }
              className="rounded-xl border px-3 py-2 text-sm outline-none"
              style={{
                borderColor: "var(--mobile-border)",
                background: "var(--mobile-surface-strong)",
              }}
            />
          </label>

          <label className="flex flex-col gap-1 text-xs font-semibold">
            <span>Description</span>
            <textarea
              rows={3}
              value={edit.description}
              onChange={(e) =>
                setEdit((prev) => ({ ...prev, description: e.target.value }))
              }
              className="rounded-xl border px-3 py-2 text-sm outline-none"
              style={{
                borderColor: "var(--mobile-border)",
                background: "var(--mobile-surface-strong)",
              }}
            />
          </label>

          <label className="flex flex-col gap-1 text-xs font-semibold">
            <span>Primary Style</span>
            <input
              type="text"
              value={edit.style}
              onChange={(e) =>
                setEdit((prev) => ({ ...prev, style: e.target.value }))
              }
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
              onClick={() =>
                setEdit((prev) => ({ ...prev, isFree: true, priceInr: 0 }))
              }
              className={`mobile-pill ${edit.isFree ? "mobile-pill-active" : ""}`}
            >
              Free
            </button>
            <button
              type="button"
              onClick={() =>
                setEdit((prev) => ({
                  ...prev,
                  isFree: false,
                  priceInr: prev.priceInr >= 9 ? prev.priceInr : 49,
                }))
              }
              className={`mobile-pill ${!edit.isFree ? "mobile-pill-active" : ""}`}
            >
              Premium
            </button>
            {!edit.isFree && (
              <input
                type="number"
                min={9}
                max={9999}
                value={edit.priceInr}
                onChange={(e) =>
                  setEdit((prev) => ({
                    ...prev,
                    priceInr: Number(e.target.value) || 0,
                  }))
                }
                aria-label="Edit price INR"
                className="w-24 rounded-xl border px-2.5 py-1.5 text-sm outline-none"
                style={{
                  borderColor: "var(--mobile-border)",
                  background: "var(--mobile-surface-strong)",
                }}
              />
            )}
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            <MobileButton
              variant="primary"
              busy={saving}
              disabled={saving}
              onClick={() => void handleSave(false)}
              className="flex-1"
            >
              <CheckCircle2 size={15} />
              <span>Save Changes</span>
            </MobileButton>

            {(record.status === "draft" || record.status === "rejected") && (
              <MobileButton
                variant="secondary"
                busy={saving}
                disabled={saving}
                onClick={() => void handleSave(true)}
              >
                <RefreshCw size={15} />
                <span>Resubmit</span>
              </MobileButton>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <MobileButton variant="secondary" onClick={onOpenPerformance}>
            <BarChart3 size={15} />
            <span>Analytics</span>
          </MobileButton>

          {confirmDelete ? (
            <MobileButton
              variant="danger"
              busy={saving}
              disabled={saving}
              onClick={() => void handleDelete()}
            >
              <Trash2 size={15} />
              <span>Confirm Remove</span>
            </MobileButton>
          ) : (
            <MobileButton
              variant="danger"
              onClick={() => setConfirmDelete(true)}
            >
              <Trash2 size={15} />
              <span>Remove Item</span>
            </MobileButton>
          )}
        </div>
      </div>
    </section>
  );
}

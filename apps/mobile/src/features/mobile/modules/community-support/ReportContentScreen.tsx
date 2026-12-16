import { useState } from "react";
import { ArrowLeft, CheckCircle2, Flag, ShieldAlert } from "lucide-react";
import {
  REPORT_CONTENT_REASONS,
  type ContentSafetyReportRecord,
  type ReportTargetType,
} from "../../core/domain/communitySupportModels";
import { getSavedContentReports } from "../../core/services/communitySupportStorage";
import { submitUnifiedContentReport } from "../../core/services/mobileCommunitySupportService";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";
import { MobileTextField } from "../../shared/ui/MobileTextField";

type ReportContentScreenProps = {
  targetType?: ReportTargetType;
  targetId?: string;
  targetTitle?: string;
  userId?: string | null;
  isAuthenticated: boolean;
  onBack: () => void;
  onRequireSignIn: () => void;
};

export function ReportContentScreen({
  targetType: initialType = "post",
  targetId: initialId = "",
  targetTitle: initialTitle = "",
  userId = null,
  isAuthenticated,
  onBack,
  onRequireSignIn,
}: ReportContentScreenProps) {
  const [targetType, setTargetType] = useState<ReportTargetType>(initialType);
  const [targetId, setTargetId] = useState(initialId);
  const [targetTitle, setTargetTitle] = useState(initialTitle);
  const [reason, setReason] = useState<string>(REPORT_CONTENT_REASONS[0]);
  const [details, setDetails] = useState("");
  const [hideLocally, setHideLocally] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [reports, setReports] = useState<ContentSafetyReportRecord[]>(() =>
    getSavedContentReports(),
  );
  const [banner, setBanner] = useState<{
    tone: "error" | "success" | "warning";
    message: string;
  } | null>(null);

  async function handleSubmitReport() {
    if (submitting) return;
    if (!isAuthenticated) {
      setBanner({
        tone: "warning",
        message: "Sign in to submit moderation safety reports.",
      });
      onRequireSignIn();
      return;
    }

    setSubmitting(true);
    setBanner(null);

    const res = await submitUnifiedContentReport({
      targetType,
      targetId:
        targetId.trim() || `general-report-${Date.now().toString(36)}`,
      targetTitle: targetTitle.trim() || "Reported Vignify Item",
      reason,
      details,
      hideLocally,
      reporterId: userId,
    });
    setSubmitting(false);

    if (!res.ok) {
      setBanner({ tone: "error", message: res.error });
      return;
    }

    setDetails("");
    setReports(getSavedContentReports());
    setBanner({ tone: "success", message: res.message });
  }

  return (
    <section className="mobile-content" aria-label="Report Content">
      <div className="flex flex-col gap-4 pb-6">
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
              Report Content
            </h1>
            <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
              Flag unsafe posts, comments, or violating catalog assets
            </p>
          </div>
        </div>

        <MobileFeedbackBanner
          tone="info"
          message="Live catalog wallpaper/content UUID reports submit directly to Supabase reports moderation; community posts & comments record safely for review."
        />

        {banner && (
          <MobileFeedbackBanner tone={banner.tone} message={banner.message} />
        )}

        <div className="flex flex-col gap-2">
          <span className="text-xs font-bold uppercase tracking-wider opacity-75">
            Target Kind
          </span>
          <div className="grid grid-cols-4 gap-1.5">
            {(
              [
                { id: "post", label: "Post" },
                { id: "comment", label: "Comment" },
                { id: "wallpaper", label: "Wallpaper" },
                { id: "content", label: "Pack" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setTargetType(opt.id)}
                className={`mobile-pill justify-center ${
                  targetType === opt.id ? "mobile-pill-active" : ""
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <MobileTextField
          label="Item / Post Title"
          value={targetTitle}
          onChange={(e) => setTargetTitle(e.target.value)}
          placeholder="Title or creator post name"
          maxLength={120}
        />

        <MobileTextField
          label="Item ID / Reference"
          value={targetId}
          onChange={(e) => setTargetId(e.target.value)}
          placeholder="ID or UUID"
          maxLength={64}
        />

        <div className="flex flex-col gap-2">
          <span className="text-xs font-bold uppercase tracking-wider opacity-75">
            Violation Reason
          </span>
          <div className="flex flex-wrap gap-1.5">
            {REPORT_CONTENT_REASONS.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setReason(r)}
                className={`mobile-pill ${reason === r ? "mobile-pill-active" : ""}`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        <div className="vm-field">
          <label className="vm-field-label" htmlFor="report-content-details">
            Evidence &amp; Context
          </label>
          <textarea
            id="report-content-details"
            rows={4}
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="Describe the policy, copyright, or safety concern (10–500 chars)..."
            maxLength={500}
            className="w-full rounded-2xl border bg-transparent p-3 text-sm outline-none"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-surface)",
              color: "var(--mobile-text)",
            }}
          />
          <p className="vm-field-helper">{details.trim().length}/500 characters</p>
        </div>

        <label
          className="mobile-card flex cursor-pointer items-center gap-2.5 p-3.5 text-xs"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          <input
            type="checkbox"
            checked={hideLocally}
            onChange={(e) => setHideLocally(e.target.checked)}
            className="h-4 w-4 accent-violet-500"
          />
          <span>Hide this item immediately from my Community Feed</span>
        </label>

        <MobileButton
          variant="danger"
          fullWidth
          busy={submitting}
          onClick={() => void handleSubmitReport()}
        >
          <Flag size={15} />
          <span>{isAuthenticated ? "Submit Safety Report" : "Sign In to Report"}</span>
        </MobileButton>

        {reports.length > 0 && (
          <div className="flex flex-col gap-2 pt-2">
            <h2 className="text-sm font-extrabold">
              Recent Reports Submitted ({reports.length})
            </h2>
            {reports.slice(0, 5).map((rpt) => (
              <div
                key={rpt.reportId}
                className="mobile-card flex items-start justify-between gap-2 p-3 text-xs"
                style={{
                  borderColor: "var(--mobile-border)",
                  background: "var(--mobile-surface)",
                }}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 font-extrabold">
                    <ShieldAlert size={13} className="text-rose-300" />
                    <span>{rpt.reportId}</span>
                  </div>
                  <div className="mt-0.5 truncate font-bold">
                    {rpt.targetTitle}
                  </div>
                  <div style={{ color: "var(--mobile-muted)" }}>{rpt.reason}</div>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-300">
                  <CheckCircle2 size={10} />
                  {rpt.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

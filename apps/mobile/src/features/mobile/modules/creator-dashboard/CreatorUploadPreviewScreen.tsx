import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  Edit3,
  MonitorSmartphone,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type { UploadedContent } from "../../components/UploadContentFlow";
import type { CreatorSubmissionRecord } from "../../core/domain/creatorDashboardModels";
import { fetchCreatorSubmissionById } from "../../core/services/mobileCreatorDashboardService";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileStatusView } from "../../shared/ui/MobileStatusView";

type CreatorUploadPreviewScreenProps = {
  submissionId: string;
  initialRecord?: CreatorSubmissionRecord | null;
  userId?: string | null;
  localUploads: readonly UploadedContent[];
  onBack: () => void;
  onEditDetails: (record: CreatorSubmissionRecord) => void;
};

type StageMode = "lockscreen" | "homescreen" | "storefront";

export function CreatorUploadPreviewScreen({
  submissionId,
  initialRecord = null,
  userId = null,
  localUploads,
  onBack,
  onEditDetails,
}: CreatorUploadPreviewScreenProps) {
  const [record, setRecord] = useState<CreatorSubmissionRecord | null>(
    initialRecord,
  );
  const [stageMode, setStageMode] = useState<StageMode>("lockscreen");
  const [loading, setLoading] = useState(!initialRecord);

  const loadRecord = useCallback(async () => {
    setLoading(true);
    const res = await fetchCreatorSubmissionById({
      id: submissionId,
      userId,
      localUploads,
    });
    setRecord(res.item ?? initialRecord);
    setLoading(false);
  }, [initialRecord, localUploads, submissionId, userId]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadRecord();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadRecord]);

  if (loading && !record) {
    return (
      <section className="mobile-content" aria-label="Upload Preview">
        <MobileStatusView
          kind="loading"
          title="Preparing Preview"
          description="Loading device stage..."
        />
      </section>
    );
  }

  if (!record) {
    return (
      <section className="mobile-content" aria-label="Upload Preview">
        <MobileStatusView
          kind="empty"
          title="Preview unavailable"
          description="This submission could not be located."
          primaryActionLabel="Back"
          onPrimaryAction={onBack}
        />
      </section>
    );
  }

  return (
    <section className="mobile-content" aria-label="Upload Preview">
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
                Upload Preview
              </h1>
              <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
                {record.title}
              </p>
            </div>
          </div>

          <MobileButton
            variant="secondary"
            onClick={() => onEditDetails(record)}
          >
            <Edit3 size={14} />
            <span>Edit</span>
          </MobileButton>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          {(
            [
              { id: "lockscreen", label: "Lock Screen" },
              { id: "homescreen", label: "Home Grid" },
              { id: "storefront", label: "Marketplace Card" },
            ] as const
          ).map((mode) => (
            <button
              key={mode.id}
              type="button"
              onClick={() => setStageMode(mode.id)}
              className={`mobile-pill shrink-0 ${
                stageMode === mode.id ? "mobile-pill-active" : ""
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>

        <div className="mx-auto w-full max-w-[290px]">
          <div
            className="relative h-[430px] overflow-hidden rounded-[2rem] border-4 shadow-2xl"
            style={{ borderColor: "#27273a" }}
          >
            <img
              src={record.imageUrl}
              alt={record.title}
              className="h-full w-full object-cover"
            />

            {stageMode === "lockscreen" && (
              <div className="absolute inset-0 flex flex-col items-center justify-between bg-black/25 px-5 py-8 text-white">
                <div className="text-center">
                  <div className="text-5xl font-extrabold tracking-tight">
                    10:08
                  </div>
                  <div className="mt-1 text-xs font-medium opacity-90">
                    Wed, Dec 16 · Preview Stage
                  </div>
                </div>
                <span className="rounded-full bg-black/60 px-3 py-1 text-[11px] font-semibold">
                  {record.category} · {record.status}
                </span>
              </div>
            )}

            {stageMode === "homescreen" && (
              <div className="absolute inset-0 flex flex-col justify-between bg-black/20 p-5">
                <div className="rounded-2xl bg-black/45 px-3 py-2 text-xs text-white backdrop-blur-md">
                  <div className="font-bold">10:08 AM</div>
                  <div className="text-[11px] opacity-80">
                    Vignify Live Widget Preview
                  </div>
                </div>
                <div className="grid grid-cols-4 gap-3 pb-2">
                  {[1, 2, 3, 4].map((slot) => (
                    <div
                      key={slot}
                      className="h-12 rounded-2xl border border-white/25 bg-white/15 backdrop-blur-md"
                    />
                  ))}
                </div>
              </div>
            )}

            {stageMode === "storefront" && (
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/70 to-transparent p-4 text-white">
                <span className="rounded-full bg-violet-500/80 px-2.5 py-0.5 text-[10px] font-bold">
                  {record.isFree ? "Free" : `₹${record.priceInr}`}
                </span>
                <div className="mt-1.5 text-base font-extrabold">
                  {record.title}
                </div>
                <div className="text-xs text-slate-300">
                  {record.category} · {record.style}
                </div>
              </div>
            )}
          </div>
        </div>

        <div
          className="mobile-card flex flex-col gap-2 p-4 text-xs"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 font-bold">
              <MonitorSmartphone size={15} className="text-cyan-400" />
              Compatibility & License
            </span>
            <span className="inline-flex items-center gap-1 text-emerald-300">
              <ShieldCheck size={14} />
              Original Submission
            </span>
          </div>
          <div style={{ color: "var(--mobile-muted)" }}>
            Category: {record.category} · Price:{" "}
            {record.isFree ? "Free Public Release" : `₹${record.priceInr} INR`}{" "}
            {record.resolution ? `· Resolution: ${record.resolution}` : ""}
          </div>
          {record.description && (
            <p className="leading-relaxed" style={{ color: "var(--mobile-muted)" }}>
              {record.description}
            </p>
          )}
          <div className="pt-1">
            <MobileButton
              variant="primary"
              fullWidth
              onClick={() => onEditDetails(record)}
            >
              <Sparkles size={15} />
              <span>Return to Upload Details</span>
            </MobileButton>
          </div>
        </div>
      </div>
    </section>
  );
}

import { useState } from "react";
import { ArrowLeft, Download, ShieldCheck } from "lucide-react";
import {
  LAUNCHER_APPLY_GUIDES,
  evaluateIconPackEntitlement,
  formatIconCountLabel,
  type IconPackDetailRecord,
} from "../../core/domain/iconPackModels.ts";
import { hasPaidLocalPurchase } from "../../core/services/collectionsStorage.ts";
import { MobileButton } from "../../shared/ui/MobileButton.tsx";

type ApplyIconsScreenProps = {
  pack: IconPackDetailRecord;
  currentUserId?: string | null;
  onBack: () => void;
  onOpenDownload: (detail: IconPackDetailRecord) => void;
};

export function ApplyIconsScreen({
  pack,
  currentUserId,
  onBack,
  onOpenDownload,
}: ApplyIconsScreenProps) {
  const [expandedLauncherId, setExpandedLauncherId] = useState<string>(
    pack.supportedLaunchers[0] ?? LAUNCHER_APPLY_GUIDES[0].id,
  );

  const entitlement = evaluateIconPackEntitlement({
    isFree: pack.isFree,
    priceInr: pack.priceInr,
    creatorId: pack.creatorId,
    currentUserId,
    isOwnedOrDownloaded: pack.isOwned || hasPaidLocalPurchase(pack.id),
  });

  return (
    <section
      className="mobile-content flex flex-col gap-4"
      aria-label="Apply Icons Instructions"
    >
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={onBack}
          aria-label="Go back"
          className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border"
          style={{
            background: "var(--mobile-surface)",
            borderColor: "var(--mobile-border)",
          }}
        >
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 className="text-xl font-extrabold tracking-tight">
            Apply Icon Pack
          </h1>
          <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
            Launcher instructions & adaptive mask tips
          </p>
        </div>
      </div>

      <div
        className="flex items-center gap-3 rounded-2xl border p-3"
        style={{
          background: "var(--mobile-surface)",
          borderColor: "var(--mobile-border)",
        }}
      >
        <img
          src={pack.imageUrl}
          alt={pack.title}
          className="h-16 w-14 shrink-0 rounded-xl object-cover"
        />
        <div className="min-w-0 flex-1">
          <strong className="block truncate text-sm font-extrabold">
            {pack.title}
          </strong>
          <span
            className="block text-xs"
            style={{ color: "var(--mobile-muted)" }}
          >
            {formatIconCountLabel(pack.iconCount)} · {pack.iconStyle} ({pack.shape})
          </span>
        </div>
      </div>

      <div
        className="flex items-start gap-2.5 rounded-2xl border p-3.5 text-xs"
        style={{
          background: "var(--mobile-surface-raised)",
          borderColor: "var(--mobile-border)",
        }}
      >
        <ShieldCheck size={18} className="mt-0.5 shrink-0 text-emerald-400" />
        <div className="space-y-1">
          <strong className="block font-extrabold">
            Launcher & Adaptive Mask Check
          </strong>
          <p className="leading-relaxed opacity-85">
            Android restricts changing system launcher icons from inside an external
            app. Pick your active home launcher below for step-by-step instructions.
          </p>
        </div>
      </div>

      <MobileButton
        type="button"
        variant="primary"
        fullWidth
        disabled={!entitlement.canDownloadDirect}
        leadingIcon={<Download size={16} />}
        onClick={() => onOpenDownload(pack)}
      >
        {entitlement.canDownloadDirect
          ? "Download Verified Icon Pack"
          : entitlement.ctaLabel}
      </MobileButton>

      <div className="flex flex-col gap-2 pt-1">
        <h2 className="text-sm font-extrabold">Launcher-Specific Setup</h2>

        {LAUNCHER_APPLY_GUIDES.map((guide) => {
          const open = expandedLauncherId === guide.id;
          const isOfficiallySupported = pack.supportedLaunchers.includes(guide.id);
          return (
            <div
              key={guide.id}
              className="overflow-hidden rounded-2xl border"
              style={{
                background: "var(--mobile-surface)",
                borderColor: open
                  ? "var(--mobile-accent)"
                  : "var(--mobile-border)",
              }}
            >
              <button
                type="button"
                aria-expanded={open}
                onClick={() => setExpandedLauncherId(open ? "" : guide.id)}
                className="flex min-h-[48px] w-full items-center justify-between gap-2 px-3.5 text-left"
              >
                <div className="min-w-0">
                  <strong className="block truncate text-xs font-extrabold">
                    {guide.title}
                  </strong>
                  <span className="text-[10.5px] font-semibold text-[#c084fc]">
                    {isOfficiallySupported ? "Verified Match" : guide.badge}
                  </span>
                </div>
                <span className="shrink-0 text-xs font-bold text-[#c084fc]">
                  {open ? "Hide" : "Steps"}
                </span>
              </button>

              {open && (
                <div className="flex flex-col gap-2 border-t border-white/10 px-3.5 py-3 text-xs">
                  <ol className="list-decimal space-y-1.5 pl-4 leading-relaxed opacity-90">
                    {guide.steps.map((step, idx) => (
                      <li key={idx}>{step}</li>
                    ))}
                  </ol>
                  <p
                    className="rounded-xl bg-black/25 p-2 text-[11px]"
                    style={{ color: "var(--mobile-muted)" }}
                  >
                    {guide.adaptiveNote}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

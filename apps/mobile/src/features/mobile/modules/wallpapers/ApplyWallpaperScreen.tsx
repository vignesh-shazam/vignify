import { useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  ExternalLink,
  Home,
  Lock,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import {
  isNativeAndroid,
  openSystemWallpaperPicker,
  setDeviceWallpaper,
  type WallpaperTarget,
} from "@/lib/native-wallpaper";
import { recordWallpaperDownload } from "@/lib/wallpapers";
import {
  OEM_APPLY_GUIDES,
  evaluateWallpaperEntitlement,
  type WallpaperDetailRecord,
} from "../../core/domain/wallpaperModels.ts";
import { hasPaidLocalPurchase } from "../../core/services/collectionsStorage.ts";
import { MobileButton } from "../../shared/ui/MobileButton.tsx";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner.tsx";

type ApplyWallpaperScreenProps = {
  wallpaper: WallpaperDetailRecord;
  currentUserId?: string | null;
  onBack: () => void;
  onOpenDownload: (detail: WallpaperDetailRecord) => void;
};

export function ApplyWallpaperScreen({
  wallpaper,
  currentUserId,
  onBack,
  onOpenDownload,
}: ApplyWallpaperScreenProps) {
  const [target, setTarget] = useState<WallpaperTarget>("both");
  const [busyAction, setBusyAction] = useState<"apply" | "picker" | null>(null);
  const [applyStatus, setApplyStatus] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);
  const [expandedGuideId, setExpandedGuideId] = useState<string>("stock");

  const entitlement = evaluateWallpaperEntitlement({
    isFree: wallpaper.isFree,
    priceInr: wallpaper.priceInr,
    creatorId: wallpaper.creatorId,
    currentUserId,
    isOwnedOrDownloaded:
      wallpaper.isOwned || hasPaidLocalPurchase(wallpaper.id),
  });

  const nativeSupported = isNativeAndroid();

  async function handleDirectApply() {
    if (busyAction || !entitlement.canApplyDirect) return;
    setBusyAction("apply");
    setApplyStatus(null);
    const res = await setDeviceWallpaper(wallpaper.imageUrl, target);
    setApplyStatus(res);
    setBusyAction(null);
    if (res.ok) {
      void recordWallpaperDownload(wallpaper.id);
    }
  }

  async function handleOpenPicker() {
    if (busyAction || !entitlement.canApplyDirect) return;
    setBusyAction("picker");
    setApplyStatus(null);
    const res = await openSystemWallpaperPicker(wallpaper.imageUrl);
    setApplyStatus(res);
    setBusyAction(null);
  }

  return (
    <section
      className="mobile-content flex flex-col gap-4"
      aria-label="Apply Wallpaper Instructions"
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
            Apply Wallpaper
          </h1>
          <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
            Set on Home screen, Lock screen, or both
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
          src={wallpaper.imageUrl}
          alt={wallpaper.title}
          className="h-20 w-16 shrink-0 rounded-xl object-cover"
        />
        <div className="min-w-0 flex-1">
          <strong className="block truncate text-sm font-extrabold">
            {wallpaper.title}
          </strong>
          <span
            className="block text-xs"
            style={{ color: "var(--mobile-muted)" }}
          >
            {wallpaper.resolution || "1440x3200"} · {wallpaper.aspectRatioLabel}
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
        <ShieldCheck
          size={18}
          className={`mt-0.5 shrink-0 ${
            nativeSupported && entitlement.canApplyDirect
              ? "text-emerald-400"
              : "text-amber-300"
          }`}
        />
        <div className="space-y-1">
          <strong className="block font-extrabold">
            {nativeSupported
              ? "Direct Android Apply Enabled"
              : "Browser Preview Mode"}
          </strong>
          <p className="leading-relaxed opacity-85">
            {nativeSupported
              ? "Uses Android SET_WALLPAPER permission via WallpaperManager for instant placement."
              : "Direct screen assignment runs inside the Vignify Android APK. Use Download to apply from your device Gallery."}
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-xs font-bold tracking-wide uppercase opacity-75">
          Choose Target Screen
        </span>
        <div className="grid grid-cols-3 gap-2">
          {(
            [
              { id: "home", label: "Home", Icon: Home },
              { id: "lock", label: "Lock", Icon: Lock },
              { id: "both", label: "Both", Icon: Smartphone },
            ] as const
          ).map(({ id, label, Icon }) => {
            const active = target === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                onClick={() => setTarget(id)}
                className={`flex min-h-[54px] flex-col items-center justify-center gap-1 rounded-2xl border text-xs font-extrabold ${
                  active
                    ? "border-transparent bg-gradient-to-r from-[#8b5cf6] to-[#c026d3] text-white"
                    : ""
                }`}
                style={
                  active
                    ? undefined
                    : {
                        background: "var(--mobile-surface)",
                        borderColor: "var(--mobile-border)",
                      }
                }
              >
                <Icon size={16} aria-hidden="true" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {applyStatus && (
        <MobileFeedbackBanner
          tone={applyStatus.ok ? "success" : "error"}
          message={applyStatus.message}
        />
      )}

      {applyStatus?.ok && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-400/35 bg-emerald-500/10 p-3 text-xs font-bold text-emerald-300">
          <CheckCircle2 size={17} />
          <span>Screen wallpaper updated successfully.</span>
        </div>
      )}

      <div className="flex flex-col gap-2">
        <MobileButton
          type="button"
          variant="primary"
          fullWidth
          busy={busyAction === "apply"}
          disabled={busyAction !== null || !entitlement.canApplyDirect}
          leadingIcon={<Smartphone size={16} />}
          onClick={() => void handleDirectApply()}
        >
          {busyAction === "apply"
            ? "Applying Wallpaper..."
            : applyStatus && !applyStatus.ok
              ? "Retry Direct Apply"
              : "Apply Now"}
        </MobileButton>

        <div className="grid grid-cols-2 gap-2">
          <MobileButton
            type="button"
            variant="secondary"
            busy={busyAction === "picker"}
            disabled={busyAction !== null || !entitlement.canApplyDirect}
            leadingIcon={<ExternalLink size={15} />}
            onClick={() => void handleOpenPicker()}
          >
            System Picker
          </MobileButton>

          <MobileButton
            type="button"
            variant="secondary"
            leadingIcon={<Download size={15} />}
            onClick={() => onOpenDownload(wallpaper)}
          >
            Save to Gallery
          </MobileButton>
        </div>
      </div>

      <div className="flex flex-col gap-2 pt-1">
        <h2 className="text-sm font-extrabold">
          Android OEM Apply Instructions
        </h2>

        {OEM_APPLY_GUIDES.map((guide) => {
          const open = expandedGuideId === guide.id;
          return (
            <div
              key={guide.id}
              className="overflow-hidden rounded-2xl border"
              style={{
                background: "var(--mobile-surface)",
                borderColor: "var(--mobile-border)",
              }}
            >
              <button
                type="button"
                aria-expanded={open}
                onClick={() => setExpandedGuideId(open ? "" : guide.id)}
                className="flex min-h-[46px] w-full items-center justify-between px-3.5 text-left text-xs font-extrabold"
              >
                <span>{guide.oem}</span>
                <span className="text-[#c084fc]">{open ? "Hide" : "Steps"}</span>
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
                    {guide.note}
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

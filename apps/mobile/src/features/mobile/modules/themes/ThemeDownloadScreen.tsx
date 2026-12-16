import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  FileCheck2,
  History,
  Lock,
  RefreshCw,
  ShieldAlert,
  Smartphone,
} from "lucide-react";
import { formatRelativeTimestamp } from "../../core/domain/discoveryModels.ts";
import {
  evaluateThemeEntitlement,
  formatPackageSize,
  isAndroidVersionCompatible,
  type ThemeDetailRecord,
  type ThemeDownloadHistoryEntry,
} from "../../core/domain/themeModels.ts";
import { formatInrPrice } from "../../core/domain/wallpaperModels.ts";
import { hasPaidLocalPurchase } from "../../core/services/collectionsStorage.ts";
import { isDeviceOffline } from "../../core/services/mobileAuthService.ts";
import {
  downloadThemeManifestPackage,
  fetchThemeDownloadHistory,
} from "../../core/services/mobileThemeCatalogService.ts";
import { MobileButton } from "../../shared/ui/MobileButton.tsx";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner.tsx";
import { MobileStatusView } from "../../shared/ui/MobileStatusView.tsx";

type ThemeDownloadScreenProps = {
  theme: ThemeDetailRecord | null;
  initialTab?: "current" | "history";
  currentUserId?: string | null;
  onBack: () => void;
  onOpenApply: (detail: ThemeDetailRecord) => void;
  onSelectHistoryTheme: (entry: ThemeDownloadHistoryEntry) => void;
  onStartCheckout?: (detail: ThemeDetailRecord) => void;
};

type DownloadStage =
  | "idle"
  | "verifying"
  | "downloading"
  | "success"
  | "error";

export function ThemeDownloadScreen({
  theme,
  initialTab = "current",
  currentUserId,
  onBack,
  onOpenApply,
  onSelectHistoryTheme,
  onStartCheckout,
}: ThemeDownloadScreenProps) {
  const [activeTab, setActiveTab] = useState<"current" | "history">(
    theme ? initialTab : "history",
  );
  const [deviceAndroidOs, setDeviceAndroidOs] = useState<number>(14);
  const [stage, setStage] = useState<DownloadStage>("idle");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [verifiedDigest, setVerifiedDigest] = useState<string | null>(null);
  const [savedPath, setSavedPath] = useState<string | null>(null);

  const [history, setHistory] = useState<ThemeDownloadHistoryEntry[]>([]);
  const [historyLoading, setHistoryLoading] = useState(true);

  const loadHistory = useCallback(async () => {
    const entries = await fetchThemeDownloadHistory(currentUserId);
    setHistory(entries);
    setHistoryLoading(false);
  }, [currentUserId]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadHistory();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadHistory]);

  const entitlement = theme
    ? evaluateThemeEntitlement({
        isFree: theme.isFree,
        priceInr: theme.priceInr,
        creatorId: theme.creatorId,
        currentUserId,
        isOwnedOrDownloaded: theme.isOwned || hasPaidLocalPurchase(theme.id),
      })
    : null;

  const isOsCompatible = theme
    ? isAndroidVersionCompatible(theme.minAndroidVersion, deviceAndroidOs)
    : true;

  async function handleDownloadPackage() {
    if (!theme || !entitlement) return;
    if (!entitlement.canDownloadDirect) {
      if (onStartCheckout) {
        onStartCheckout(theme);
        return;
      }
      setStage("error");
      setStatusMessage(
        `This theme requires purchase (${formatInrPrice(theme.isFree, theme.priceInr)}). Complete checkout first to download the manifest.`,
      );
      return;
    }

    if (!theme.themeJson && isDeviceOffline()) {
      setStage("error");
      setStatusMessage("No internet connection. Reconnect and tap Retry.");
      return;
    }

    setStage("verifying");
    setStatusMessage("Checking package integrity and SHA-256 manifest...");

    setStage("downloading");
    const result = await downloadThemeManifestPackage(theme);

    if (!result.ok) {
      setStage("error");
      setStatusMessage(result.message);
      return;
    }

    setVerifiedDigest(result.sha256Short ?? theme.sha256Digest);
    setSavedPath(result.savedTo ?? "Downloads/theme.vignify-theme.json");
    setStage("success");
    setStatusMessage(result.message);
    void loadHistory();
  }

  return (
    <section
      className="mobile-content flex flex-col gap-4"
      aria-label="Theme Download and History"
    >
      <div className="flex items-center justify-between gap-2">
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
              Theme Downloads
            </h1>
            <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
              Verified manifest packages & version history
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void loadHistory()}
          aria-label="Refresh theme download history"
          className="grid h-10 w-10 place-items-center rounded-xl border"
          style={{
            background: "var(--mobile-surface)",
            borderColor: "var(--mobile-border)",
          }}
        >
          <RefreshCw size={15} />
        </button>
      </div>

      {theme && (
        <div
          className="grid grid-cols-2 gap-1.5 rounded-2xl border p-1"
          style={{
            background: "var(--mobile-surface)",
            borderColor: "var(--mobile-border)",
          }}
          role="tablist"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "current"}
            onClick={() => setActiveTab("current")}
            className={`min-h-[38px] rounded-xl text-xs font-bold ${
              activeTab === "current"
                ? "bg-gradient-to-r from-[#8b5cf6] to-[#c026d3] text-white"
                : ""
            }`}
          >
            Package Check
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "history"}
            onClick={() => setActiveTab("history")}
            className={`inline-flex min-h-[38px] items-center justify-center gap-1 rounded-xl text-xs font-bold ${
              activeTab === "history"
                ? "bg-gradient-to-r from-[#8b5cf6] to-[#c026d3] text-white"
                : ""
            }`}
          >
            <History size={13} />
            History ({history.length})
          </button>
        </div>
      )}

      {activeTab === "current" && theme && entitlement ? (
        <div className="flex flex-col gap-3">
          <div
            className="flex items-center gap-3 rounded-2xl border p-3"
            style={{
              background: "var(--mobile-surface)",
              borderColor: "var(--mobile-border)",
            }}
          >
            <img
              src={theme.imageUrl}
              alt={theme.title}
              className="h-20 w-16 shrink-0 rounded-xl object-cover"
            />
            <div className="min-w-0 flex-1">
              <strong className="block truncate text-sm font-extrabold">
                {theme.title}
              </strong>
              <span
                className="block text-xs"
                style={{ color: "var(--mobile-muted)" }}
              >
                {theme.version} · {formatPackageSize(theme.packageSizeBytes)}
              </span>
              <span className="mt-1 inline-block rounded-full bg-purple-500/20 px-2 py-0.5 text-[10px] font-bold text-[#e9d5ff]">
                {formatInrPrice(theme.isFree, theme.priceInr)} · Minimum{" "}
                {theme.minAndroidVersion}
              </span>
            </div>
          </div>

          <div
            className="flex flex-col gap-2 rounded-2xl border p-3.5 text-xs"
            style={{
              background: "var(--mobile-surface)",
              borderColor: "var(--mobile-border)",
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <strong className="inline-flex items-center gap-1.5 font-extrabold">
                <FileCheck2 size={15} className="text-cyan-400" />
                Compatibility & Checksum
              </strong>
              <select
                aria-label="Target device Android version"
                value={deviceAndroidOs}
                onChange={(e) =>
                  setDeviceAndroidOs(Number.parseInt(e.target.value, 10))
                }
                className="min-h-[34px] rounded-xl border px-2 text-xs font-semibold"
                style={{
                  background: "var(--mobile-surface-raised)",
                  borderColor: "var(--mobile-border)",
                  color: "var(--mobile-text)",
                }}
              >
                <option value={15}>Device: Android 15</option>
                <option value={14}>Device: Android 14</option>
                <option value={13}>Device: Android 13</option>
                <option value={12}>Device: Android 12</option>
                <option value={11}>Device: Android 11</option>
              </select>
            </div>

            {isOsCompatible ? (
              <p className="text-emerald-300">
                Compatible with Android {deviceAndroidOs}. Package digest:{" "}
                {theme.sha256Digest}
              </p>
            ) : (
              <p className="text-amber-300">
                Requires {theme.minAndroidVersion} for full system controls;
                Android {deviceAndroidOs} still supports live in-app Vignify
                colors and wallpaper assets.
              </p>
            )}

            {!entitlement.canDownloadDirect && (
              <p className="inline-flex items-center gap-1.5 text-rose-300">
                <Lock size={13} />
                Premium entitlement required before package export.
              </p>
            )}
          </div>

          {statusMessage && (
            <MobileFeedbackBanner
              tone={
                stage === "success"
                  ? "success"
                  : stage === "error"
                    ? "error"
                    : "info"
              }
              message={statusMessage}
            />
          )}

          {stage === "success" && (
            <div
              className="flex flex-col gap-2 rounded-2xl border border-emerald-400/35 bg-emerald-500/10 p-3.5 text-xs"
              role="status"
            >
              <strong className="inline-flex items-center gap-1.5 font-extrabold text-emerald-300">
                <CheckCircle2 size={16} />
                Package Verified & Saved
              </strong>
              {savedPath && <span className="opacity-85">File: {savedPath}</span>}
              {verifiedDigest && (
                <span className="font-mono text-[11px] opacity-80">
                  SHA-256: {verifiedDigest}
                </span>
              )}
              <MobileButton
                type="button"
                variant="primary"
                fullWidth
                leadingIcon={<Smartphone size={16} />}
                onClick={() => onOpenApply(theme)}
              >
                Proceed to Apply Theme
              </MobileButton>
            </div>
          )}

          <MobileButton
            type="button"
            variant={stage === "success" ? "secondary" : "primary"}
            fullWidth
            busy={stage === "verifying" || stage === "downloading"}
            disabled={stage === "verifying" || stage === "downloading"}
            leadingIcon={
              stage === "error" ? (
                <ShieldAlert size={16} />
              ) : (
                <Download size={16} />
              )
            }
            onClick={() => void handleDownloadPackage()}
          >
            {stage === "error"
              ? "Retry Package Download"
              : stage === "success"
                ? "Download Copy Again"
                : entitlement.ctaLabel}
          </MobileButton>
        </div>
      ) : historyLoading ? (
        <div className="flex flex-col gap-2.5" aria-busy="true">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="vm-skeleton h-20 w-full" />
          ))}
        </div>
      ) : history.length === 0 ? (
        <MobileStatusView
          kind="empty"
          customIcon={<History size={24} />}
          title="No theme downloads yet"
          description="Downloaded theme manifests and packages will be listed here with SHA-256 checksum verification."
          primaryActionLabel="Browse Themes"
          onPrimaryAction={onBack}
        />
      ) : (
        <div className="flex flex-col gap-2.5">
          {history.map((entry) => (
            <article
              key={`${entry.id}-${entry.themeId}`}
              className="flex items-center gap-3 rounded-2xl border p-2.5"
              style={{
                background: "var(--mobile-surface)",
                borderColor: "var(--mobile-border)",
              }}
            >
              <img
                src={entry.imageUrl}
                alt={entry.title}
                className="h-16 w-14 shrink-0 rounded-xl object-cover"
              />
              <div className="min-w-0 flex-1">
                <strong className="block truncate text-xs font-extrabold">
                  {entry.title} ({entry.version})
                </strong>
                <span
                  className="block truncate text-[11px]"
                  style={{ color: "var(--mobile-muted)" }}
                >
                  {entry.savedLocation} ·{" "}
                  {formatRelativeTimestamp(entry.downloadedAt)}
                </span>
                <span className="mt-1 inline-block rounded-full bg-cyan-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-cyan-300">
                  sha256:{entry.sha256Short}
                </span>
              </div>
              <button
                type="button"
                onClick={() => onSelectHistoryTheme(entry)}
                className="min-h-[38px] shrink-0 rounded-xl border px-3 text-xs font-bold text-[#c084fc]"
                style={{
                  background: "var(--mobile-surface-raised)",
                  borderColor: "var(--mobile-border)",
                }}
              >
                Open
              </button>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

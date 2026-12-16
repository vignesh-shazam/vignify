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
  evaluateIconPackEntitlement,
  formatIconCountLabel,
  type IconDownloadHistoryEntry,
  type IconPackDetailRecord,
} from "../../core/domain/iconPackModels.ts";
import { formatPackageSize } from "../../core/domain/themeModels.ts";
import { formatInrPrice } from "../../core/domain/wallpaperModels.ts";
import { hasPaidLocalPurchase } from "../../core/services/collectionsStorage.ts";
import { isDeviceOffline } from "../../core/services/mobileAuthService.ts";
import {
  downloadIconPackManifest,
  fetchIconDownloadHistory,
} from "../../core/services/mobileIconService.ts";
import { MobileButton } from "../../shared/ui/MobileButton.tsx";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner.tsx";
import { MobileStatusView } from "../../shared/ui/MobileStatusView.tsx";

type IconPackDownloadScreenProps = {
  pack: IconPackDetailRecord | null;
  initialTab?: "current" | "history";
  currentUserId?: string | null;
  onBack: () => void;
  onOpenApply: (detail: IconPackDetailRecord) => void;
  onSelectHistoryPack: (entry: IconDownloadHistoryEntry) => void;
  onStartCheckout?: (detail: IconPackDetailRecord) => void;
};

type DownloadStage = "idle" | "verifying" | "downloading" | "success" | "error";

export function IconPackDownloadScreen({
  pack,
  initialTab = "current",
  currentUserId,
  onBack,
  onOpenApply,
  onSelectHistoryPack,
  onStartCheckout,
}: IconPackDownloadScreenProps) {
  const [activeTab, setActiveTab] = useState<"current" | "history">(
    pack ? initialTab : "history",
  );
  const [selectedLauncher, setSelectedLauncher] = useState<string>(
    pack?.supportedLaunchers[0] ?? "Nova Launcher",
  );
  const [stage, setStage] = useState<DownloadStage>("idle");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [savedPath, setSavedPath] = useState<string | null>(null);
  const [digest, setDigest] = useState<string | null>(null);

  const [history, setHistory] = useState<IconDownloadHistoryEntry[]>([]);
  const [historyLoading, setHistoryLoading] = useState(true);

  const loadHistory = useCallback(async () => {
    const entries = await fetchIconDownloadHistory(currentUserId);
    setHistory(entries);
    setHistoryLoading(false);
  }, [currentUserId]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadHistory();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadHistory]);

  const entitlement = pack
    ? evaluateIconPackEntitlement({
        isFree: pack.isFree,
        priceInr: pack.priceInr,
        creatorId: pack.creatorId,
        currentUserId,
        isOwnedOrDownloaded: pack.isOwned || hasPaidLocalPurchase(pack.id),
      })
    : null;

  async function handleDownloadPack() {
    if (!pack || !entitlement) return;
    if (!entitlement.canDownloadDirect) {
      if (onStartCheckout) {
        onStartCheckout(pack);
        return;
      }
      setStage("error");
      setStatusMessage(
        `Paid pack (${formatInrPrice(pack.isFree, pack.priceInr)}). Complete checkout first to download the pack manifest.`,
      );
      return;
    }

    if (pack.sourceTable !== "curated" && isDeviceOffline()) {
      setStage("error");
      setStatusMessage("Offline mode detected. Reconnect and tap Retry.");
      return;
    }

    setStage("verifying");
    setStatusMessage("Validating pack manifest and SHA-256 signature...");

    setStage("downloading");
    const res = await downloadIconPackManifest(pack);

    if (!res.ok) {
      setStage("error");
      setStatusMessage(res.message);
      return;
    }

    setSavedPath(res.savedTo ?? "Downloads/icon-pack.vignify-iconpack.json");
    setDigest(res.sha256Short ?? pack.sha256Digest);
    setStage("success");
    setStatusMessage(res.message);
    void loadHistory();
  }

  return (
    <section
      className="mobile-content flex flex-col gap-4"
      aria-label="Icon Pack Download and History"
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
              Icon Downloads
            </h1>
            <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
              Verified manifest exports & launcher history
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void loadHistory()}
          aria-label="Refresh icon download history"
          className="grid h-10 w-10 place-items-center rounded-xl border"
          style={{
            background: "var(--mobile-surface)",
            borderColor: "var(--mobile-border)",
          }}
        >
          <RefreshCw size={15} />
        </button>
      </div>

      {pack && (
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
            Export Pack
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

      {activeTab === "current" && pack && entitlement ? (
        <div className="flex flex-col gap-3">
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
              className="h-20 w-16 shrink-0 rounded-xl object-cover"
            />
            <div className="min-w-0 flex-1">
              <strong className="block truncate text-sm font-extrabold">
                {pack.title}
              </strong>
              <span
                className="block text-xs"
                style={{ color: "var(--mobile-muted)" }}
              >
                {pack.version} · {formatIconCountLabel(pack.iconCount)}
              </span>
              <span className="mt-1 inline-block rounded-full bg-purple-500/20 px-2 py-0.5 text-[10px] font-bold text-[#e9d5ff]">
                {formatInrPrice(pack.isFree, pack.priceInr)} ·{" "}
                {formatPackageSize(pack.packageSizeBytes)}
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
                Target Launcher Check
              </strong>
              <select
                aria-label="Target launcher"
                value={selectedLauncher}
                onChange={(e) => setSelectedLauncher(e.target.value)}
                className="min-h-[34px] rounded-xl border px-2 text-xs font-semibold"
                style={{
                  background: "var(--mobile-surface-raised)",
                  borderColor: "var(--mobile-border)",
                  color: "var(--mobile-text)",
                }}
              >
                {pack.supportedLaunchers.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
            <p className="opacity-80">
              Verified compatibility with {selectedLauncher}. Adaptive masking{" "}
              {pack.adaptiveMaskingSupported ? "is enabled" : "not required"} for
              unmapped app glyphs.
            </p>
            {!entitlement.canDownloadDirect && (
              <p className="inline-flex items-center gap-1 text-rose-300">
                <Lock size={13} />
                Premium entitlement check locked until checkout.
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
                Icon Pack Manifest Verified
              </strong>
              {savedPath && <span className="opacity-85">Saved: {savedPath}</span>}
              {digest && (
                <span className="font-mono text-[11px] opacity-80">
                  SHA-256: {digest}
                </span>
              )}
              <MobileButton
                type="button"
                variant="primary"
                fullWidth
                leadingIcon={<Smartphone size={16} />}
                onClick={() => onOpenApply(pack)}
              >
                Open Launcher Apply Guide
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
            onClick={() => void handleDownloadPack()}
          >
            {stage === "error"
              ? "Retry Download"
              : stage === "success"
                ? "Export Pack Copy Again"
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
          title="No icon pack downloads yet"
          description="Downloaded icon pack manifests and launcher receipts appear here."
          primaryActionLabel="Browse Icon Packs"
          onPrimaryAction={onBack}
        />
      ) : (
        <div className="flex flex-col gap-2.5">
          {history.map((entry) => (
            <article
              key={`${entry.id}-${entry.packId}`}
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
                  {formatIconCountLabel(entry.iconCount)} ·{" "}
                  {formatRelativeTimestamp(entry.downloadedAt)}
                </span>
                <span className="mt-1 inline-block rounded-full bg-cyan-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-cyan-300">
                  sha256:{entry.sha256Short}
                </span>
              </div>
              <button
                type="button"
                onClick={() => onSelectHistoryPack(entry)}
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

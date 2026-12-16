import { useState } from "react";
import { ArrowLeft, Download, ShieldAlert, Trash2 } from "lucide-react";
import type { UserProfileRecord } from "../../core/domain/profileSettingsModels";
import { requestAccountDeletionWorkflow } from "../../core/services/mobileProfileSettingsService";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";

type DeleteAccountScreenProps = {
  userId?: string | null;
  email?: string | null;
  profile: UserProfileRecord | null;
  isAuthenticated: boolean;
  savedCount: number;
  uploadsCount: number;
  onBack: () => void;
  onRequireAuth: (message: string) => void;
  onAccountDeleted: (message: string) => void;
};

export function DeleteAccountScreen({
  userId = null,
  email = null,
  profile,
  isAuthenticated,
  savedCount,
  uploadsCount,
  onBack,
  onRequireAuth,
  onAccountDeleted,
}: DeleteAccountScreenProps) {
  const [confirmationText, setConfirmationText] = useState("");
  const [acknowledged, setAcknowledged] = useState(false);
  const [finalStepOpen, setFinalStepOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [banner, setBanner] = useState<{
    tone: "error" | "success" | "info";
    message: string;
  } | null>(null);

  function handleExportSummary() {
    const payload = {
      exportedAt: new Date().toISOString(),
      account: {
        id: userId,
        displayName: profile?.displayName,
        username: profile?.username,
        location: profile?.location,
      },
      summary: {
        savedCount,
        uploadsCount,
      },
    };
    try {
      const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `vignify-account-export-${Date.now()}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      setBanner({
        tone: "info",
        message: "Downloaded account summary JSON archive.",
      });
    } catch {
      setBanner({
        tone: "info",
        message: "Prepared account summary snapshot.",
      });
    }
  }

  async function handleConfirmDeletion() {
    if (busy) return;
    if (!isAuthenticated) {
      onRequireAuth("Sign in to request permanent account deletion.");
      return;
    }

    setBusy(true);
    setBanner(null);

    const res = await requestAccountDeletionWorkflow({
      userId,
      email,
      confirmationText,
      acknowledgedIrreversible: acknowledged,
    });

    if (!res.ok) {
      setBanner({ tone: "error", message: res.message });
      setFinalStepOpen(false);
      setBusy(false);
      return;
    }

    setBusy(false);
    onAccountDeleted(res.message);
  }

  return (
    <section className="mobile-content" aria-label="Delete Account">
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
            <h1 className="text-xl font-extrabold tracking-tight text-rose-200">
              Delete Account
            </h1>
            <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
              Permanent account removal & data export
            </p>
          </div>
        </div>

        <div
          className="mobile-card flex items-start gap-2.5 p-4 text-xs"
          style={{
            borderColor: "rgba(244, 63, 94, 0.45)",
            background: "rgba(244, 63, 94, 0.10)",
          }}
        >
          <ShieldAlert size={18} className="mt-0.5 shrink-0 text-rose-300" />
          <div className="flex flex-col gap-1.5 leading-relaxed text-rose-100/90">
            <strong>Permanent Consequences:</strong>
            <span>
              • Your profile handle, avatar, saved collections, and AI drafts
              will be permanently erased or anonymized.
            </span>
            <span>
              • Active sessions across all devices will sign out immediately.
            </span>
            <span>
              • Financial audit records, if applicable, remain retained where
              legally required.
            </span>
          </div>
        </div>

        <MobileButton
          variant="secondary"
          fullWidth
          onClick={handleExportSummary}
        >
          <Download size={15} />
          <span>Download Account Data Summary (.json)</span>
        </MobileButton>

        <div
          className="mobile-card flex flex-col gap-3 p-4"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          <label className="flex items-start gap-2.5 text-xs leading-relaxed">
            <input
              type="checkbox"
              checked={acknowledged}
              onChange={(e) => setAcknowledged(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-rose-500"
            />
            <span>
              I understand that deleting my Vignify account cannot be undone.
            </span>
          </label>

          <label className="flex flex-col gap-1 text-xs font-semibold">
            <span>
              Type <strong>DELETE MY ACCOUNT</strong>
              {email ? ` or ${email}` : ""} to confirm
            </span>
            <input
              type="text"
              value={confirmationText}
              onChange={(e) => setConfirmationText(e.target.value)}
              placeholder="DELETE MY ACCOUNT"
              className="rounded-xl border px-3 py-2 text-sm outline-none"
              style={{
                borderColor: "var(--mobile-border)",
                background: "var(--mobile-surface-strong)",
              }}
            />
          </label>
        </div>

        {banner && (
          <MobileFeedbackBanner tone={banner.tone} message={banner.message} />
        )}

        {finalStepOpen ? (
          <div className="flex gap-2">
            <MobileButton
              variant="danger"
              busy={busy}
              disabled={busy}
              className="flex-1"
              onClick={() => void handleConfirmDeletion()}
            >
              <Trash2 size={15} />
              <span>Irreversibly Delete Account</span>
            </MobileButton>
            <MobileButton
              variant="secondary"
              onClick={() => setFinalStepOpen(false)}
            >
              <span>Cancel</span>
            </MobileButton>
          </div>
        ) : (
          <div className="flex gap-2">
            <MobileButton
              variant="danger"
              className="flex-1"
              onClick={() => setFinalStepOpen(true)}
            >
              <Trash2 size={15} />
              <span>Continue to Deletion</span>
            </MobileButton>
            <MobileButton variant="secondary" onClick={onBack}>
              <span>Keep Account</span>
            </MobileButton>
          </div>
        )}
      </div>
    </section>
  );
}

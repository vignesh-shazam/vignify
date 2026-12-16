import { useState } from "react";
import { ArrowLeft, Camera, CheckCircle2, Trash2 } from "lucide-react";
import {
  validateAvatarUploadFile,
  type UserProfileRecord,
} from "../../core/domain/profileSettingsModels";
import {
  removeMyAvatar,
  uploadMyAvatarFile,
} from "../../core/services/mobileProfileSettingsService";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";

type ChangeAvatarScreenProps = {
  userId?: string | null;
  profile: UserProfileRecord | null;
  isAuthenticated: boolean;
  onBack: () => void;
  onRequireAuth: (message: string) => void;
  onAvatarUpdated: (nextUrl: string, nextPath: string | null) => void;
};

export function ChangeAvatarScreen({
  userId = null,
  profile,
  isAuthenticated,
  onBack,
  onRequireAuth,
  onAvatarUpdated,
}: ChangeAvatarScreenProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>(
    profile?.avatarUrl || "/images/vignify/profile-bg.jpg",
  );
  const [busy, setBusy] = useState(false);
  const [banner, setBanner] = useState<{
    tone: "error" | "success" | "info";
    message: string;
  } | null>(null);

  function handleFilePicked(file: File | null) {
    if (!file) return;
    const check = validateAvatarUploadFile({
      fileName: file.name,
      mimeType: file.type,
      sizeBytes: file.size,
    });
    if (!check.valid) {
      setBanner({ tone: "error", message: check.error || "Invalid avatar file." });
      return;
    }

    setBanner(null);
    setSelectedFile(file);
    try {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          setPreviewUrl(reader.result);
        }
      };
      reader.readAsDataURL(file);
    } catch {
      /* preview fallback stays active */
    }
  }

  async function handleUpload() {
    if (busy) return;
    if (!isAuthenticated || !userId) {
      onRequireAuth("Sign in to upload a profile avatar.");
      return;
    }
    if (!selectedFile) {
      setBanner({
        tone: "error",
        message: "Select a JPEG, PNG, or WebP photo first.",
      });
      return;
    }

    setBusy(true);
    setBanner(null);

    const res = await uploadMyAvatarFile({ userId, file: selectedFile });
    if (!res.ok) {
      setBanner({ tone: "error", message: res.message });
      setBusy(false);
      return;
    }

    const finalUrl = res.avatarUrl || previewUrl;
    setPreviewUrl(finalUrl);
    setSelectedFile(null);
    setBanner({ tone: "success", message: res.message });
    setBusy(false);
    onAvatarUpdated(finalUrl, res.avatarPath ?? null);
  }

  async function handleRemove() {
    if (busy) return;
    if (!isAuthenticated || !userId) {
      onRequireAuth("Sign in to manage your profile avatar.");
      return;
    }

    setBusy(true);
    setBanner(null);
    const res = await removeMyAvatar({
      userId,
      avatarPath: profile?.avatarPath ?? null,
    });
    if (!res.ok) {
      setBanner({ tone: "error", message: res.message });
      setBusy(false);
      return;
    }

    setPreviewUrl("/images/vignify/profile-bg.jpg");
    setSelectedFile(null);
    setBanner({ tone: "info", message: res.message });
    setBusy(false);
    onAvatarUpdated("/images/vignify/profile-bg.jpg", null);
  }

  return (
    <section className="mobile-content" aria-label="Change Avatar">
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
              Change Avatar
            </h1>
            <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
              JPEG, PNG or WebP · Max 2 MB
            </p>
          </div>
        </div>

        <div
          className="mobile-card flex flex-col items-center gap-4 p-6"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          <img
            src={previewUrl}
            alt="Avatar preview"
            className="h-32 w-32 rounded-full border-2 object-cover shadow-lg"
            style={{ borderColor: "#8b5cf6" }}
          />

          <label
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-surface-strong)",
            }}
          >
            <Camera size={15} className="text-violet-400" />
            <span>{selectedFile ? selectedFile.name : "Choose Image File"}</span>
            <input
              type="file"
              className="sr-only"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => handleFilePicked(e.target.files?.[0] ?? null)}
            />
          </label>
        </div>

        {banner && (
          <MobileFeedbackBanner tone={banner.tone} message={banner.message} />
        )}

        <div className="flex gap-2">
          <MobileButton
            variant="primary"
            busy={busy}
            disabled={busy || !selectedFile}
            onClick={() => void handleUpload()}
            className="flex-1"
          >
            <CheckCircle2 size={15} />
            <span>Upload Avatar</span>
          </MobileButton>

          {profile?.avatarPath && (
            <MobileButton
              variant="danger"
              busy={busy}
              disabled={busy}
              onClick={() => void handleRemove()}
            >
              <Trash2 size={15} />
              <span>Remove</span>
            </MobileButton>
          )}
        </div>
      </div>
    </section>
  );
}

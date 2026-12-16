import { useState } from "react";
import { ArrowLeft, Camera, CheckCircle2 } from "lucide-react";
import type {
  EditProfileInput,
  UserProfileRecord,
} from "../../core/domain/profileSettingsModels";
import { updateMyProfileDetails } from "../../core/services/mobileProfileSettingsService";
import {
  getProfileEditDraft,
  saveProfileEditDraft,
} from "../../core/services/profileSettingsStorage";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";

type EditProfileScreenProps = {
  userId?: string | null;
  initialProfile: UserProfileRecord | null;
  isAuthenticated: boolean;
  onBack: () => void;
  onRequireAuth: (message: string) => void;
  onOpenAvatarPicker: () => void;
  onSaved: (updated: UserProfileRecord) => void;
};

export function EditProfileScreen({
  userId = null,
  initialProfile,
  isAuthenticated,
  onBack,
  onRequireAuth,
  onOpenAvatarPicker,
  onSaved,
}: EditProfileScreenProps) {
  const [form, setForm] = useState<EditProfileInput>(() => {
    const draft = getProfileEditDraft();
    if (draft) return draft;
    return {
      displayName: initialProfile?.displayName || "",
      username: initialProfile?.username || "",
      bio: initialProfile?.bio || "",
      location: initialProfile?.location || "",
    };
  });
  const [submitting, setSubmitting] = useState(false);
  const [banner, setBanner] = useState<{
    tone: "error" | "success" | "info";
    message: string;
  } | null>(null);

  function updateField(patch: Partial<EditProfileInput>) {
    setForm((prev) => {
      const next = { ...prev, ...patch };
      saveProfileEditDraft(next);
      return next;
    });
  }

  async function handleSubmit() {
    if (submitting) return;
    if (!isAuthenticated || !userId) {
      saveProfileEditDraft(form);
      onRequireAuth("Sign in to update your Vignify profile. Edits preserved.");
      return;
    }

    setSubmitting(true);
    setBanner(null);

    const res = await updateMyProfileDetails({ userId, input: form });
    if (!res.ok) {
      setBanner({ tone: "error", message: res.message });
      setSubmitting(false);
      return;
    }

    setBanner({ tone: "success", message: res.message });
    setSubmitting(false);
    if (res.profile) {
      onSaved(res.profile);
    }
  }

  function handleCancel() {
    saveProfileEditDraft(null);
    onBack();
  }

  return (
    <section className="mobile-content" aria-label="Edit Profile">
      <div className="flex flex-col gap-4 pb-6">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleCancel}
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
                Edit Profile
              </h1>
              <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
                Public handle, display name & bio
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenAvatarPicker}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-surface)",
            }}
          >
            <Camera size={14} />
            <span>Change Avatar</span>
          </button>
        </div>

        {banner && (
          <MobileFeedbackBanner tone={banner.tone} message={banner.message} />
        )}

        <div
          className="mobile-card flex flex-col gap-3.5 p-4"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          <label className="flex flex-col gap-1 text-xs font-semibold">
            <span>Display Name (1–100 chars)</span>
            <input
              type="text"
              maxLength={100}
              value={form.displayName}
              onChange={(e) => updateField({ displayName: e.target.value })}
              placeholder="Your public creator name"
              className="rounded-xl border px-3 py-2 text-sm outline-none"
              style={{
                borderColor: "var(--mobile-border)",
                background: "var(--mobile-surface-strong)",
              }}
            />
          </label>

          <label className="flex flex-col gap-1 text-xs font-semibold">
            <span>Username (lowercase, digits, _ or -, 3–32 chars)</span>
            <input
              type="text"
              maxLength={32}
              value={form.username}
              onChange={(e) =>
                updateField({
                  username: e.target.value.replace(/^@+/, "").toLowerCase(),
                })
              }
              placeholder="vignesh_studio"
              className="rounded-xl border px-3 py-2 text-sm outline-none"
              style={{
                borderColor: "var(--mobile-border)",
                background: "var(--mobile-surface-strong)",
              }}
            />
          </label>

          <label className="flex flex-col gap-1 text-xs font-semibold">
            <span>Bio ({form.bio.length}/500)</span>
            <textarea
              rows={3}
              maxLength={500}
              value={form.bio}
              onChange={(e) => updateField({ bio: e.target.value })}
              placeholder="Tell followers about your wallpapers, themes & devices..."
              className="rounded-xl border px-3 py-2 text-sm outline-none"
              style={{
                borderColor: "var(--mobile-border)",
                background: "var(--mobile-surface-strong)",
              }}
            />
          </label>

          <label className="flex flex-col gap-1 text-xs font-semibold">
            <span>Location (max 100 chars)</span>
            <input
              type="text"
              maxLength={100}
              value={form.location}
              onChange={(e) => updateField({ location: e.target.value })}
              placeholder="City or Country"
              className="rounded-xl border px-3 py-2 text-sm outline-none"
              style={{
                borderColor: "var(--mobile-border)",
                background: "var(--mobile-surface-strong)",
              }}
            />
          </label>

          <div className="flex gap-2 pt-1">
            <MobileButton
              variant="primary"
              busy={submitting}
              disabled={submitting}
              onClick={() => void handleSubmit()}
              className="flex-1"
            >
              <CheckCircle2 size={15} />
              <span>Save Profile</span>
            </MobileButton>
            <MobileButton variant="secondary" onClick={handleCancel}>
              <span>Cancel</span>
            </MobileButton>
          </div>
        </div>
      </div>
    </section>
  );
}

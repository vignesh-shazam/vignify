import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  BadgeCheck,
  CheckCircle2,
  Clock,
  Layers,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import {
  CREATOR_REVENUE_SHARE_PCT,
  CREATOR_UPLOAD_CATEGORIES,
  PLATFORM_COMMISSION_PCT,
  type CreatorOnboardingInput,
  type CreatorOnboardingProfile,
  type CreatorUploadCategory,
} from "../../core/domain/creatorDashboardModels";
import {
  getSavedCreatorOnboarding,
  saveCreatorOnboarding,
} from "../../core/services/creatorDashboardStorage";
import {
  fetchCreatorOnboardingState,
  submitCreatorApplication,
} from "../../core/services/mobileCreatorDashboardService";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";
import { MobileStatusView } from "../../shared/ui/MobileStatusView";

type BecomeCreatorScreenProps = {
  userId?: string | null;
  defaultDisplayName?: string;
  isAuthenticated: boolean;
  onBack: () => void;
  onRequireAuth: (message: string) => void;
  onOpenDashboard: () => void;
};

export function BecomeCreatorScreen({
  userId = null,
  defaultDisplayName = "",
  isAuthenticated,
  onBack,
  onRequireAuth,
  onOpenDashboard,
}: BecomeCreatorScreenProps) {
  const [profile, setProfile] = useState<CreatorOnboardingProfile | null>(() =>
    getSavedCreatorOnboarding(),
  );
  const [form, setForm] = useState<CreatorOnboardingInput>(() => {
    const saved = getSavedCreatorOnboarding();
    return {
      displayName: saved?.displayName || defaultDisplayName,
      bio: saved?.bio || "",
      specialties: saved?.specialties?.length
        ? saved.specialties
        : ["Wallpaper"],
      portfolioUrl: saved?.portfolioUrl || "",
      acceptedTerms: saved?.acceptedTerms ?? false,
    };
  });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [banner, setBanner] = useState<{
    tone: "error" | "warning" | "success" | "info";
    message: string;
  } | null>(null);

  const loadStatus = useCallback(async () => {
    setLoading(true);
    const res = await fetchCreatorOnboardingState(userId);
    setProfile(res.profile);
    if (res.profile.displayName || res.profile.bio) {
      setForm((prev) => ({
        displayName: prev.displayName || res.profile.displayName,
        bio: prev.bio || res.profile.bio,
        specialties:
          res.profile.specialties.length > 0
            ? res.profile.specialties
            : prev.specialties,
        portfolioUrl: prev.portfolioUrl || res.profile.portfolioUrl,
        acceptedTerms: prev.acceptedTerms || res.profile.acceptedTerms,
      }));
    }
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadStatus();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadStatus]);

  function toggleSpecialty(cat: CreatorUploadCategory) {
    setForm((prev) => {
      const exists = prev.specialties.includes(cat);
      const next = exists
        ? prev.specialties.filter((s) => s !== cat)
        : [...prev.specialties, cat];
      return { ...prev, specialties: next };
    });
  }

  async function handleSubmitApplication() {
    if (submitting) return;
    if (!isAuthenticated) {
      saveCreatorOnboarding({
        ...form,
        status: profile?.status ?? "not_applied",
      });
      onRequireAuth(
        "Sign in to apply as a Vignify Creator. Your application details are preserved.",
      );
      return;
    }

    setSubmitting(true);
    setBanner(null);

    const res = await submitCreatorApplication({
      userId,
      input: form,
    });

    if (!res.ok) {
      saveCreatorOnboarding({
        ...form,
        status: profile?.status ?? "not_applied",
      });
      setBanner({
        tone: "error",
        message: res.message,
      });
      setSubmitting(false);
      return;
    }

    if (res.profile) {
      setProfile(res.profile);
    }
    setBanner({
      tone: "success",
      message: res.message,
    });
    setSubmitting(false);
  }

  const status = profile?.status ?? "not_applied";

  return (
    <section className="mobile-content" aria-label="Become a Creator">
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
              Become a Creator
            </h1>
            <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
              Publish Android packs, track analytics & manage payouts
            </p>
          </div>
        </div>

        {loading ? (
          <MobileStatusView
            kind="loading"
            title="Checking Creator Status"
            description="Fetching onboarding verification details..."
          />
        ) : (
          <>
            <div
              className="mobile-card flex flex-col gap-3 p-4"
              style={{
                borderColor: "var(--mobile-border)",
                background:
                  "linear-gradient(135deg, rgba(139,92,246,0.16), rgba(34,211,238,0.08))",
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-violet-300">
                  <Sparkles size={14} />
                  Vignify Creator Studio
                </span>
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-bold">
                  {status === "approved"
                    ? "Verified Approved"
                    : status === "pending_review"
                      ? "Active · Pending Verification"
                      : status === "action_required"
                        ? "Action Required"
                        : "Open Enrollment"}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div
                  className="rounded-xl border p-2.5"
                  style={{
                    borderColor: "var(--mobile-border)",
                    background: "var(--mobile-surface)",
                  }}
                >
                  <div className="font-bold">
                    {CREATOR_REVENUE_SHARE_PCT}% Net Share
                  </div>
                  <div style={{ color: "var(--mobile-muted)" }}>
                    {PLATFORM_COMMISSION_PCT}% platform fee
                  </div>
                </div>
                <div
                  className="rounded-xl border p-2.5"
                  style={{
                    borderColor: "var(--mobile-border)",
                    background: "var(--mobile-surface)",
                  }}
                >
                  <div className="font-bold">All 7 Pack Types</div>
                  <div style={{ color: "var(--mobile-muted)" }}>
                    Walls, Themes, Icons & more
                  </div>
                </div>
              </div>

              {(status === "approved" || status === "pending_review") && (
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                    {status === "approved" ? (
                      <BadgeCheck size={15} />
                    ) : (
                      <Clock size={15} />
                    )}
                    {profile?.reviewNote ||
                      "Creator workspace ready for uploads and performance tracking."}
                  </span>
                  <MobileButton variant="primary" onClick={onOpenDashboard}>
                    <Layers size={15} />
                    <span>Open Creator Dashboard</span>
                  </MobileButton>
                </div>
              )}

              {status === "action_required" && (
                <div className="flex items-start gap-2 rounded-xl border border-amber-400/35 bg-amber-500/10 p-2.5 text-xs text-amber-200">
                  <ShieldAlert size={16} className="shrink-0" />
                  <span>
                    {profile?.reviewNote ||
                      "Update your portfolio link and originality agreement below to complete verification."}
                  </span>
                </div>
              )}
            </div>

            {banner && (
              <MobileFeedbackBanner
                tone={banner.tone}
                message={banner.message}
              />
            )}

            <div
              className="mobile-card flex flex-col gap-3 p-4"
              style={{
                borderColor: "var(--mobile-border)",
                background: "var(--mobile-surface)",
              }}
            >
              <h2 className="text-sm font-bold">
                {status === "not_applied"
                  ? "Creator Application Details"
                  : "Update Creator Application"}
              </h2>

              <label className="flex flex-col gap-1 text-xs font-semibold">
                <span>Creator Display Name</span>
                <input
                  type="text"
                  value={form.displayName}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      displayName: e.target.value,
                    }))
                  }
                  placeholder="e.g., PixelCraft Studio"
                  className="rounded-xl border px-3 py-2 text-sm outline-none"
                  style={{
                    borderColor: "var(--mobile-border)",
                    background: "var(--mobile-surface-strong)",
                  }}
                />
              </label>

              <label className="flex flex-col gap-1 text-xs font-semibold">
                <span>Creator Bio (min 10 chars)</span>
                <textarea
                  rows={3}
                  value={form.bio}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, bio: e.target.value }))
                  }
                  placeholder="Describe your Android visual style, device targets, and craftsmanship..."
                  className="rounded-xl border px-3 py-2 text-sm outline-none"
                  style={{
                    borderColor: "var(--mobile-border)",
                    background: "var(--mobile-surface-strong)",
                  }}
                />
              </label>

              <div className="flex flex-col gap-1.5 text-xs font-semibold">
                <span>Specialties</span>
                <div className="flex flex-wrap gap-1.5">
                  {CREATOR_UPLOAD_CATEGORIES.map((cat) => {
                    const active = form.specialties.includes(cat);
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => toggleSpecialty(cat)}
                        className={`mobile-pill ${active ? "mobile-pill-active" : ""}`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              </div>

              <label className="flex flex-col gap-1 text-xs font-semibold">
                <span>Portfolio URL (optional)</span>
                <input
                  type="url"
                  value={form.portfolioUrl}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      portfolioUrl: e.target.value,
                    }))
                  }
                  placeholder="https://behance.net/yourstudio"
                  className="rounded-xl border px-3 py-2 text-sm outline-none"
                  style={{
                    borderColor: "var(--mobile-border)",
                    background: "var(--mobile-surface-strong)",
                  }}
                />
              </label>

              <label className="flex items-start gap-2.5 text-xs leading-relaxed">
                <input
                  type="checkbox"
                  checked={form.acceptedTerms}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      acceptedTerms: e.target.checked,
                    }))
                  }
                  className="mt-0.5 h-4 w-4 accent-violet-500"
                />
                <span style={{ color: "var(--mobile-muted)" }}>
                  I confirm uploaded wallpapers, themes, icons, widgets, and
                  audio are original or licensed for distribution on Vignify.
                </span>
              </label>

              <div className="flex flex-wrap gap-2 pt-1">
                <MobileButton
                  variant="primary"
                  busy={submitting}
                  disabled={submitting}
                  onClick={() => void handleSubmitApplication()}
                  className="flex-1"
                >
                  <CheckCircle2 size={16} />
                  <span>
                    {status === "not_applied"
                      ? "Submit Creator Application"
                      : "Save Application Updates"}
                  </span>
                </MobileButton>

                {isAuthenticated && (
                  <MobileButton variant="secondary" onClick={onOpenDashboard}>
                    <span>Dashboard</span>
                  </MobileButton>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

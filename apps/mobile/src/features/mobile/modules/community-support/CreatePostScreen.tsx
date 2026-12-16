import { useState } from "react";
import { ArrowLeft, ImagePlus, Send, ShieldCheck, X } from "lucide-react";
import {
  COMMUNITY_POST_CATEGORIES,
  DEFAULT_CREATE_POST_DRAFT,
  validatePostImageAttachment,
  type CommunityPostCategory,
  type CommunityPostRecord,
  type CreatePostDraftInput,
} from "../../core/domain/communitySupportModels";
import {
  getSavedCreatePostDraft,
  saveCreatePostDraft,
} from "../../core/services/communitySupportStorage";
import { publishCommunityPost } from "../../core/services/mobileCommunitySupportService";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";
import { MobileTextField } from "../../shared/ui/MobileTextField";

type CreatePostScreenProps = {
  userId?: string | null;
  authorHandle?: string;
  authorName?: string;
  authorAvatarUrl?: string;
  isAuthenticated: boolean;
  onBack: () => void;
  onRequireSignIn: () => void;
  onPublished: (post: CommunityPostRecord) => void;
};

const COMPOSABLE_CATEGORIES = COMMUNITY_POST_CATEGORIES.filter(
  (c): c is Exclude<CommunityPostCategory, "All"> => c !== "All",
);

export function CreatePostScreen({
  userId = null,
  authorHandle,
  authorName,
  authorAvatarUrl,
  isAuthenticated,
  onBack,
  onRequireSignIn,
  onPublished,
}: CreatePostScreenProps) {
  const [draft, setDraft] = useState<CreatePostDraftInput>(() =>
    getSavedCreatePostDraft(),
  );
  const [submitting, setSubmitting] = useState(false);
  const [banner, setBanner] = useState<{
    tone: "error" | "success" | "info" | "warning";
    message: string;
  } | null>(null);

  function updateDraft(patch: Partial<CreatePostDraftInput>) {
    setDraft((prev) => {
      const next = { ...prev, ...patch };
      saveCreatePostDraft(next);
      return next;
    });
  }

  function handleSelectImageFile(file: File | undefined) {
    if (!file) return;
    const check = validatePostImageAttachment({
      sizeBytes: file.size,
      mimeType: file.type,
    });
    if (!check.valid) {
      setBanner({ tone: "error", message: check.error });
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      if (!result) {
        setBanner({
          tone: "error",
          message: "Could not read selected screenshot file.",
        });
        return;
      }
      updateDraft({ imageUrl: result, imageName: file.name });
      setBanner({
        tone: "success",
        message: `Attached screenshot "${file.name}". Draft saved automatically.`,
      });
    };
    reader.readAsDataURL(file);
  }

  async function handlePublish() {
    if (submitting) return;
    if (!isAuthenticated) {
      setBanner({
        tone: "warning",
        message: "Sign in to publish showcases or tutorials to Community.",
      });
      onRequireSignIn();
      return;
    }

    setSubmitting(true);
    setBanner(null);
    const res = await publishCommunityPost({
      draft,
      userId,
      authorHandle,
      authorName,
      authorAvatarUrl,
    });
    setSubmitting(false);

    if (!res.ok) {
      setBanner({ tone: "error", message: res.error });
      return;
    }

    setDraft(DEFAULT_CREATE_POST_DRAFT);
    onPublished(res.post);
  }

  return (
    <section className="mobile-content" aria-label="Create Community Post">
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
            <div>
              <h1 className="text-xl font-extrabold tracking-tight">
                Create Post
              </h1>
              <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
                Share Android setups, tips &amp; guides · auto-saved draft
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              saveCreatePostDraft(null);
              setDraft(DEFAULT_CREATE_POST_DRAFT);
              setBanner({ tone: "info", message: "Post draft cleared." });
            }}
            className="text-xs font-bold text-rose-300"
          >
            Clear
          </button>
        </div>

        {banner && (
          <MobileFeedbackBanner tone={banner.tone} message={banner.message} />
        )}

        <div className="flex flex-col gap-2">
          <span className="text-xs font-bold uppercase tracking-wider opacity-75">
            Post Category
          </span>
          <div className="flex flex-wrap gap-1.5">
            {COMPOSABLE_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => updateDraft({ category: cat })}
                className={`mobile-pill ${
                  draft.category === cat ? "mobile-pill-active" : ""
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <MobileTextField
          label="Post Title"
          value={draft.title}
          onChange={(e) => updateDraft({ title: e.target.value })}
          placeholder="e.g. Obsidian Minimal Setup on Pixel 9 Pro"
          maxLength={120}
          helperText={`${draft.title.trim().length}/120 characters (minimum 5)`}
        />

        <div className="vm-field">
          <label className="vm-field-label" htmlFor="community-post-body">
            Setup Story / Tutorial Steps
          </label>
          <textarea
            id="community-post-body"
            rows={5}
            value={draft.body}
            onChange={(e) => updateDraft({ body: e.target.value })}
            placeholder="Share wallpapers, icon packs, launcher settings, or battery tips..."
            maxLength={1000}
            className="w-full rounded-2xl border bg-transparent p-3 text-sm outline-none"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-surface)",
              color: "var(--mobile-text)",
            }}
          />
          <p className="vm-field-helper">
            {draft.body.trim().length}/1,000 characters (minimum 12)
          </p>
        </div>

        <MobileTextField
          label="Device & Launcher Tag"
          value={draft.deviceTag}
          onChange={(e) => updateDraft({ deviceTag: e.target.value })}
          placeholder="Pixel 9 Pro · Android 15 · Nova"
          maxLength={60}
        />

        <div
          className="mobile-card flex flex-col gap-2.5 p-3.5 text-xs"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          <div className="flex items-center justify-between">
            <span className="font-bold">Optional Setup Screenshot</span>
            <span style={{ color: "var(--mobile-muted)" }}>JPEG / PNG / WebP · ≤5 MB</span>
          </div>

          {draft.imageUrl ? (
            <div className="relative overflow-hidden rounded-2xl border border-white/10">
              <img
                src={draft.imageUrl}
                alt={draft.imageName || "Attached preview"}
                className="max-h-48 w-full object-cover"
              />
              <button
                type="button"
                onClick={() => updateDraft({ imageUrl: "", imageName: "" })}
                aria-label="Remove attached image"
                className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-black/75 text-white"
              >
                <X size={15} />
              </button>
            </div>
          ) : (
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-violet-400/50 p-4 font-bold text-violet-200">
              <ImagePlus size={17} />
              <span>Select Screenshot From Device</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => handleSelectImageFile(e.target.files?.[0])}
              />
            </label>
          )}
        </div>

        <div
          className="mobile-card flex items-start gap-2.5 p-3 text-xs"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          <ShieldCheck size={16} className="mt-0.5 shrink-0 text-emerald-400" />
          <span style={{ color: "var(--mobile-muted)" }}>
            Posts run through safety keyword screening before publishing and
            preserve drafts if offline or interrupted.
          </span>
        </div>

        <MobileButton
          variant="primary"
          fullWidth
          busy={submitting}
          onClick={() => void handlePublish()}
        >
          <Send size={15} />
          <span>{isAuthenticated ? "Publish Post" : "Sign In to Publish"}</span>
        </MobileButton>
      </div>
    </section>
  );
}

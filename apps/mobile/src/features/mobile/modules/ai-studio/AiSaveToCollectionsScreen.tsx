import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  FolderHeart,
  FolderPlus,
} from "lucide-react";
import type { UploadedContent } from "../../components/UploadContentFlow";
import {
  getAiTypeDescriptor,
  type AiGeneratedVariant,
  type AiGenerationJob,
} from "../../core/domain/aiStudioModels";
import type { UserCollectionFolder } from "../../core/domain/collectionsModels";
import {
  getLocalCollectionFolders,
  saveLocalCollectionFolders,
} from "../../core/services/collectionsStorage";
import {
  createOrRenameCollectionFolder,
  fetchSavedCollectionFolders,
} from "../../core/services/mobileCollectionsService";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";
import { MobileStatusView } from "../../shared/ui/MobileStatusView";
import { buildVariantFilterCss } from "./AiGenerationResultsScreen";

type AiSaveToCollectionsScreenProps = {
  job: AiGenerationJob;
  variant: AiGeneratedVariant;
  userId?: string | null;
  onBack: () => void;
  onSaveToLibrary: (content: UploadedContent) => void;
  onOpenSavedCollections: () => void;
};

export function AiSaveToCollectionsScreen({
  job,
  variant,
  userId = null,
  onBack,
  onSaveToLibrary,
  onOpenSavedCollections,
}: AiSaveToCollectionsScreenProps) {
  const desc = getAiTypeDescriptor(job.creationType);
  const [folders, setFolders] = useState<UserCollectionFolder[]>([]);
  const [selectedFolderId, setSelectedFolderId] = useState<string>("");
  const [newFolderTitle, setNewFolderTitle] = useState("");
  const [newFolderOpen, setNewFolderOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [banner, setBanner] = useState<{
    tone: "error" | "success" | "info";
    message: string;
  } | null>(null);

  const loadFolders = useCallback(async () => {
    setLoading(true);
    const res = await fetchSavedCollectionFolders(userId);
    setFolders(res.folders);
    if (res.folders[0]) {
      setSelectedFolderId(res.folders[0].id);
    }
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadFolders();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadFolders]);

  async function handleCreateFolder() {
    if (saving) return;
    setSaving(true);
    setBanner(null);

    const res = await createOrRenameCollectionFolder({
      userId,
      title: newFolderTitle,
      description: "Saved creations from Vignify AI Studio",
      isPublic: false,
    });

    if (!res.ok || !res.folder) {
      setBanner({ tone: "error", message: res.message });
      setSaving(false);
      return;
    }

    setFolders(getLocalCollectionFolders());
    setSelectedFolderId(res.folder.id);
    setNewFolderTitle("");
    setNewFolderOpen(false);
    setBanner({ tone: "success", message: res.message });
    setSaving(false);
  }

  function handleSaveCreation() {
    if (saving || savedSuccess) return;
    setSaving(true);
    setBanner(null);

    if (selectedFolderId) {
      const updated = folders.map((folder) => {
        if (folder.id !== selectedFolderId) return folder;
        const mergedIds = folder.itemIds.includes(variant.id)
          ? folder.itemIds
          : [variant.id, ...folder.itemIds];
        return {
          ...folder,
          itemIds: mergedIds,
          updatedAt: new Date().toISOString(),
        };
      });
      saveLocalCollectionFolders(updated);
      setFolders(updated);
    }

    const mappedCategory: UploadedContent["category"] =
      desc.creatorCategory === "Theme" ||
      desc.creatorCategory === "Icons" ||
      desc.creatorCategory === "Ringtone"
        ? desc.creatorCategory
        : "Wallpaper";

    onSaveToLibrary({
      id: variant.id,
      category: mappedCategory,
      title: job.title,
      description: job.prompt,
      tags: ["AI Studio", job.stylePreset],
      fileName: `vignify-ai-${variant.seed}.svg`,
      fileType: "image/svg+xml",
      previewUrl: variant.previewDataUrl,
      createdAt: new Date().toISOString(),
    });

    setSavedSuccess(true);
    setSaving(false);
    setBanner({
      tone: "success",
      message: selectedFolderId
        ? `Saved "${job.title}" to My Library & selected collection folder.`
        : `Saved "${job.title}" to My Library.`,
    });
  }

  return (
    <section className="mobile-content" aria-label="AI Save to Collections">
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
              Save to Collections
            </h1>
            <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
              Store your AI asset in personal folders & library
            </p>
          </div>
        </div>

        <div
          className="mobile-card flex items-center gap-3 p-3.5"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          <img
            src={variant.previewDataUrl}
            alt={job.title}
            className="h-16 w-16 shrink-0 rounded-xl object-cover"
            style={{ filter: buildVariantFilterCss(variant.edits) }}
          />
          <div className="min-w-0 text-xs">
            <div className="truncate text-sm font-bold">{job.title}</div>
            <div style={{ color: "var(--mobile-muted)" }}>
              {desc.shortLabel} · Seed {variant.seed}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold">Select Collection Folder</h2>
          <button
            type="button"
            onClick={() => setNewFolderOpen((p) => !p)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-violet-400"
          >
            <FolderPlus size={14} />
            New Folder
          </button>
        </div>

        {newFolderOpen && (
          <div
            className="mobile-card flex gap-2 p-3"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-surface)",
            }}
          >
            <input
              type="text"
              value={newFolderTitle}
              onChange={(e) => setNewFolderTitle(e.target.value)}
              placeholder="Folder name (e.g., AI AMOLED)"
              className="flex-1 rounded-xl border px-3 py-2 text-sm outline-none"
              style={{
                borderColor: "var(--mobile-border)",
                background: "var(--mobile-surface-strong)",
              }}
            />
            <MobileButton
              variant="primary"
              busy={saving}
              disabled={saving}
              onClick={() => void handleCreateFolder()}
            >
              Create
            </MobileButton>
          </div>
        )}

        {loading ? (
          <MobileStatusView
            kind="loading"
            title="Loading Folders"
            description="Fetching your saved collection folders..."
          />
        ) : folders.length === 0 ? (
          <MobileStatusView
            kind="empty"
            title="No custom folders yet"
            description="Create a folder above or save directly to My Library below."
            primaryActionLabel="Create Folder"
            onPrimaryAction={() => setNewFolderOpen(true)}
          />
        ) : (
          <div className="flex flex-col gap-2">
            {folders.map((folder) => {
              const selected = folder.id === selectedFolderId;
              return (
                <button
                  key={folder.id}
                  type="button"
                  onClick={() => setSelectedFolderId(folder.id)}
                  className="mobile-card flex items-center justify-between gap-2 p-3 text-left"
                  style={{
                    borderColor: selected ? "#8b5cf6" : "var(--mobile-border)",
                    background: selected
                      ? "rgba(139, 92, 246, 0.14)"
                      : "var(--mobile-surface)",
                  }}
                >
                  <div className="min-w-0">
                    <div className="truncate text-sm font-bold">
                      {folder.title}
                    </div>
                    <div
                      className="text-[11px]"
                      style={{ color: "var(--mobile-muted)" }}
                    >
                      {folder.itemIds.length} items ·{" "}
                      {folder.isPublic ? "Public" : "Private"}
                    </div>
                  </div>
                  <FolderHeart
                    size={16}
                    className={selected ? "text-violet-400" : "opacity-50"}
                  />
                </button>
              );
            })}
          </div>
        )}

        {banner && (
          <MobileFeedbackBanner tone={banner.tone} message={banner.message} />
        )}

        {savedSuccess ? (
          <MobileButton
            variant="primary"
            fullWidth
            onClick={onOpenSavedCollections}
          >
            <CheckCircle2 size={15} />
            <span>Open Saved Collections</span>
          </MobileButton>
        ) : (
          <MobileButton
            variant="primary"
            fullWidth
            busy={saving}
            disabled={saving}
            onClick={handleSaveCreation}
          >
            <FolderHeart size={15} />
            <span>Save Creation</span>
          </MobileButton>
        )}
      </div>
    </section>
  );
}

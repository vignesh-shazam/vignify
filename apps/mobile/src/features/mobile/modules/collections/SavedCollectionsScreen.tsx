import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  FolderPlus,
  Globe,
  Lock,
  Pencil,
  RefreshCw,
  Trash2,
} from "lucide-react";
import type { UserCollectionFolder } from "../../core/domain/collectionsModels";
import {
  createOrRenameCollectionFolder,
  deleteCollectionFolderById,
  fetchSavedCollectionFolders,
} from "../../core/services/mobileCollectionsService";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";
import { MobileStatusView } from "../../shared/ui/MobileStatusView";

type SavedCollectionsScreenProps = {
  userId?: string | null;
  onBack: () => void;
};

export function SavedCollectionsScreen({
  userId = null,
  onBack,
}: SavedCollectionsScreenProps) {
  const [folders, setFolders] = useState<UserCollectionFolder[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [editorOpen, setEditorOpen] = useState(false);
  const [editingFolderId, setEditingFolderId] = useState<string | null>(null);
  const [titleInput, setTitleInput] = useState("");
  const [descInput, setDescInput] = useState("");
  const [isPublic, setIsPublic] = useState(false);
  const [saving, setSaving] = useState(false);
  const [banner, setBanner] = useState<{
    tone: "success" | "warning" | "error";
    message: string;
  } | null>(null);

  const loadFolders = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      const res = await fetchSavedCollectionFolders(userId);
      setFolders(res.folders);
      if (res.errorMessage) {
        setBanner({ tone: "warning", message: res.errorMessage });
      }
      setLoading(false);
      setRefreshing(false);
    },
    [userId],
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadFolders(false);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadFolders]);

  function openNewFolderForm() {
    setEditingFolderId(null);
    setTitleInput("");
    setDescInput("");
    setIsPublic(false);
    setEditorOpen(true);
    setBanner(null);
  }

  function openRenameForm(folder: UserCollectionFolder) {
    setEditingFolderId(folder.id);
    setTitleInput(folder.title);
    setDescInput(folder.description);
    setIsPublic(folder.isPublic);
    setEditorOpen(true);
    setBanner(null);
  }

  async function handleSubmitFolder() {
    if (saving) return;
    setSaving(true);
    setBanner(null);

    const res = await createOrRenameCollectionFolder({
      userId,
      folderId: editingFolderId,
      title: titleInput,
      description: descInput,
      isPublic,
    });

    setSaving(false);
    if (!res.ok) {
      // Preserve form input on failure cleanly
      setBanner({ tone: "error", message: res.message });
      return;
    }

    setEditorOpen(false);
    setBanner({ tone: "success", message: res.message });
    await loadFolders(false);
  }

  async function handleDelete(folder: UserCollectionFolder) {
    const res = await deleteCollectionFolderById({
      userId,
      folderId: folder.id,
    });
    setBanner({ tone: "warning", message: res.message });
    await loadFolders(false);
  }

  return (
    <section className="mobile-content" aria-label="Saved collections">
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
                Saved Collections
              </h1>
              <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
                Organize custom folders ({folders.length})
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void loadFolders(true)}
            aria-label="Refresh saved collections"
            className="grid h-10 w-10 place-items-center rounded-xl border"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-surface)",
            }}
          >
            <RefreshCw
              size={17}
              className={refreshing ? "vm-spin" : undefined}
            />
          </button>
        </div>

        <MobileButton variant="primary" fullWidth onClick={openNewFolderForm}>
          <FolderPlus size={16} />
          New Collection Folder
        </MobileButton>

        {banner && (
          <MobileFeedbackBanner tone={banner.tone} message={banner.message} />
        )}

        {editorOpen && (
          <div
            className="space-y-3 rounded-2xl border p-4 text-xs"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-surface)",
            }}
          >
            <strong className="block text-sm font-extrabold">
              {editingFolderId ? "Rename Collection" : "Create Collection"}
            </strong>

            <input
              type="text"
              value={titleInput}
              onChange={(e) => setTitleInput(e.target.value)}
              placeholder="Folder title (1–80 chars)"
              aria-label="Collection folder title"
              className="w-full rounded-xl border bg-transparent px-3 py-2 font-semibold"
              style={{ borderColor: "var(--mobile-border)" }}
            />

            <textarea
              rows={2}
              value={descInput}
              onChange={(e) => setDescInput(e.target.value)}
              placeholder="Optional note (up to 400 chars)"
              aria-label="Collection folder description"
              className="w-full rounded-xl border bg-transparent p-2.5"
              style={{ borderColor: "var(--mobile-border)" }}
            />

            <button
              type="button"
              onClick={() => setIsPublic((prev) => !prev)}
              className="flex w-full items-center justify-between rounded-xl border px-3 py-2 font-bold"
              style={{ borderColor: "var(--mobile-border)" }}
            >
              <span>Visibility</span>
              <span className="inline-flex items-center gap-1 text-purple-300">
                {isPublic ? <Globe size={13} /> : <Lock size={13} />}
                {isPublic ? "Public" : "Private"}
              </span>
            </button>

            <div className="grid grid-cols-2 gap-2">
              <MobileButton
                variant="secondary"
                fullWidth
                onClick={() => setEditorOpen(false)}
              >
                Cancel
              </MobileButton>
              <MobileButton
                variant="primary"
                fullWidth
                disabled={saving}
                onClick={() => void handleSubmitFolder()}
              >
                {saving
                  ? "Saving..."
                  : editingFolderId
                    ? "Save Changes"
                    : "Create Folder"}
              </MobileButton>
            </div>
          </div>
        )}

        {loading ? (
          <div className="flex flex-col gap-2.5" aria-busy="true">
            <div className="vm-skeleton h-20 w-full rounded-2xl" />
            <div className="vm-skeleton h-20 w-full rounded-2xl" />
          </div>
        ) : folders.length === 0 ? (
          <MobileStatusView
            kind="empty"
            title="No custom folders yet"
            description="Create folders to group wallpapers, icon packs, themes, ringtones, widgets, and controls."
            primaryActionLabel="Create Collection"
            onPrimaryAction={openNewFolderForm}
          />
        ) : (
          <div className="flex flex-col gap-2.5">
            {folders.map((folder) => (
              <div
                key={folder.id}
                className="flex items-start justify-between gap-3 rounded-2xl border p-3.5"
                style={{
                  borderColor: "var(--mobile-border)",
                  background: "var(--mobile-surface)",
                }}
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <strong className="truncate text-sm font-extrabold">
                      {folder.title}
                    </strong>
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2 py-0.5 text-[9.5px] font-bold">
                      {folder.isPublic ? (
                        <Globe size={9} />
                      ) : (
                        <Lock size={9} />
                      )}
                      {folder.isPublic ? "Public" : "Private"}
                    </span>
                  </div>
                  {folder.description && (
                    <p
                      className="line-clamp-2 text-xs"
                      style={{ color: "var(--mobile-muted)" }}
                    >
                      {folder.description}
                    </p>
                  )}
                  <span
                    className="block text-[10.5px] font-semibold"
                    style={{ color: "var(--mobile-muted)" }}
                  >
                    {folder.itemIds.length} items · Updated{" "}
                    {new Date(folder.updatedAt).toLocaleDateString()}
                  </span>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openRenameForm(folder)}
                    aria-label={`Rename ${folder.title}`}
                    className="grid h-9 w-9 place-items-center rounded-xl border"
                    style={{ borderColor: "var(--mobile-border)" }}
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDelete(folder)}
                    aria-label={`Delete ${folder.title}`}
                    className="grid h-9 w-9 place-items-center rounded-xl border text-rose-300"
                    style={{ borderColor: "var(--mobile-border)" }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

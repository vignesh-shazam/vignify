import { useMemo, useState } from "react";
import { ArrowLeft, ChevronRight, Search, Wand2, X } from "lucide-react";
import {
  AI_CREATION_TYPES,
  type AiCreationTypeId,
} from "../../core/domain/aiStudioModels";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileStatusView } from "../../shared/ui/MobileStatusView";

type SelectAiCreationTypeScreenProps = {
  onBack: () => void;
  onSelectType: (typeId: AiCreationTypeId) => void;
  onOpenPromptBuilder: () => void;
};

export function SelectAiCreationTypeScreen({
  onBack,
  onSelectType,
  onOpenPromptBuilder,
}: SelectAiCreationTypeScreenProps) {
  const [query, setQuery] = useState("");

  const visibleTypes = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return AI_CREATION_TYPES;
    return AI_CREATION_TYPES.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.outputFormatLabel.toLowerCase().includes(q),
    );
  }, [query]);

  return (
    <section className="mobile-content" aria-label="Select AI Creation Type">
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
              Select AI Creation Type
            </h1>
            <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
              Choose what Android customization pack to generate
            </p>
          </div>
        </div>

        <div
          className="flex items-center gap-2 rounded-2xl border px-3 py-2"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          <Search
            size={16}
            className="shrink-0"
            style={{ color: "var(--mobile-muted)" }}
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Wallpaper, Theme, Icon Pack, Audio..."
            className="w-full bg-transparent text-sm outline-none"
          />
          {query.length > 0 && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear filter"
            >
              <X size={15} />
            </button>
          )}
        </div>

        {visibleTypes.length === 0 ? (
          <MobileStatusView
            kind="empty"
            title="No creation tools match"
            description="Clear your search to see all 7 AI studio generators."
            primaryActionLabel="Show All Types"
            onPrimaryAction={() => setQuery("")}
          />
        ) : (
          <div className="flex flex-col gap-2.5">
            {visibleTypes.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectType(item.id)}
                className="mobile-card flex items-center justify-between gap-3 p-3.5 text-left"
                style={{
                  borderColor: "var(--mobile-border)",
                  background: "var(--mobile-surface)",
                }}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-extrabold">{item.label}</span>
                    <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                      {item.freeQuotaUnitsCost} Free Units
                    </span>
                  </div>
                  <p
                    className="mt-1 text-xs leading-relaxed"
                    style={{ color: "var(--mobile-muted)" }}
                  >
                    {item.description}
                  </p>
                  <div
                    className="mt-1.5 text-[11px] font-medium"
                    style={{ color: "var(--mobile-muted)" }}
                  >
                    Output: {item.outputFormatLabel}
                  </div>
                </div>
                <ChevronRight size={18} className="shrink-0 opacity-70" />
              </button>
            ))}

            <MobileButton
              variant="secondary"
              fullWidth
              onClick={onOpenPromptBuilder}
            >
              <Wand2 size={15} />
              <span>Launch Prompt Builder First</span>
            </MobileButton>
          </div>
        )}
      </div>
    </section>
  );
}

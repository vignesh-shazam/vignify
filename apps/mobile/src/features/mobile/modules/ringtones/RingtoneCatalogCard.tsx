import { Download, Heart, Loader2, Music2, Pause, Play } from "lucide-react";
import { formatCompactCount } from "../../core/domain/discoveryModels.ts";
import {
  formatAudioDuration,
  type RingtoneDetailRecord,
} from "../../core/domain/ringtoneModels.ts";
import { formatInrPrice } from "../../core/domain/wallpaperModels.ts";

type RingtoneCatalogCardProps = {
  ringtone: RingtoneDetailRecord;
  isSaved: boolean;
  isActiveTrack: boolean;
  isPlaying: boolean;
  isLoadingAudio: boolean;
  progressRatio?: number;
  onTogglePlay: (ringtone: RingtoneDetailRecord) => void;
  onToggleSave: (ringtone: RingtoneDetailRecord) => void;
  onSelect: (ringtone: RingtoneDetailRecord) => void;
};

export function RingtoneCatalogCard({
  ringtone,
  isSaved,
  isActiveTrack,
  isPlaying,
  isLoadingAudio,
  progressRatio = 0,
  onTogglePlay,
  onToggleSave,
  onSelect,
}: RingtoneCatalogCardProps) {
  const priceLabel = formatInrPrice(ringtone.isFree, ringtone.priceInr);

  return (
    <article
      className="relative flex flex-col gap-2.5 overflow-hidden rounded-2xl border p-3.5 transition-colors"
      style={{
        background: isActiveTrack
          ? "var(--mobile-surface-raised)"
          : "var(--mobile-surface)",
        borderColor: isActiveTrack
          ? "var(--mobile-accent)"
          : "var(--mobile-border)",
      }}
    >
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => onTogglePlay(ringtone)}
          aria-label={isPlaying ? `Pause ${ringtone.title}` : `Play ${ringtone.title}`}
          aria-pressed={isPlaying}
          className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-white shadow-md transition-transform active:scale-95"
          style={{ background: ringtone.accentGradient }}
        >
          {isLoadingAudio && isActiveTrack ? (
            <Loader2 size={20} className="vm-spin" />
          ) : isPlaying ? (
            <Pause size={20} fill="currentColor" />
          ) : (
            <Play size={20} fill="currentColor" />
          )}
        </button>

        <button
          type="button"
          onClick={() => onSelect(ringtone)}
          className="flex min-w-0 flex-1 flex-col items-start gap-0.5 text-left"
        >
          <div className="flex w-full items-center gap-1.5">
            <strong className="truncate text-sm font-extrabold">
              {ringtone.title}
            </strong>
            <span
              className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                ringtone.isFree
                  ? "bg-emerald-500/20 text-emerald-300"
                  : "bg-purple-500/25 text-purple-200"
              }`}
            >
              {priceLabel}
            </span>
          </div>

          <span
            className="inline-flex items-center gap-1.5 text-[11px]"
            style={{ color: "var(--mobile-muted)" }}
          >
            <span>{ringtone.creatorHandle}</span>
            <span>· {ringtone.ringtoneCategory}</span>
            <span>· {formatAudioDuration(ringtone.durationSeconds)}</span>
          </span>
        </button>

        <button
          type="button"
          onClick={() => onToggleSave(ringtone)}
          aria-label={isSaved ? `Unsave ${ringtone.title}` : `Save ${ringtone.title}`}
          aria-pressed={isSaved}
          className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border"
          style={{
            borderColor: isSaved
              ? "rgba(236, 72, 153, 0.55)"
              : "var(--mobile-border)",
            background: isSaved
              ? "rgba(236, 72, 153, 0.14)"
              : "rgba(15, 23, 42, 0.25)",
          }}
        >
          <Heart
            size={16}
            className={isSaved ? "fill-pink-500 text-pink-400" : undefined}
          />
        </button>
      </div>

      <button
        type="button"
        onClick={() => onSelect(ringtone)}
        aria-label={`Inspect ${ringtone.title} audio player`}
        className="flex items-end gap-1 pt-1"
      >
        {ringtone.waveformPeaks.map((peak, index) => {
          const barFraction = (index + 1) / ringtone.waveformPeaks.length;
          const highlighted = isActiveTrack && barFraction <= progressRatio;
          return (
            <span
              key={index}
              className="flex-1 rounded-full transition-all"
              style={{
                height: `${Math.max(8, Math.round(peak * 0.28))}px`,
                background: highlighted
                  ? "#22d3ee"
                  : isActiveTrack
                    ? "rgba(192, 132, 252, 0.55)"
                    : "rgba(148, 163, 184, 0.3)",
              }}
            />
          );
        })}
      </button>

      <div
        className="flex items-center justify-between text-[10.5px]"
        style={{ color: "var(--mobile-muted)" }}
      >
        <span className="inline-flex items-center gap-1">
          <Music2 size={11} />
          {ringtone.formatLabel} · {ringtone.bitrateKbps} kbps
        </span>
        <span className="inline-flex items-center gap-1 font-semibold">
          <Download size={10} />
          {formatCompactCount(ringtone.downloadsCount)}
        </span>
      </div>
    </article>
  );
}

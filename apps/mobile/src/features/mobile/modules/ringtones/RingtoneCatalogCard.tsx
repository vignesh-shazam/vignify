import { ChevronRight, Download, Loader2, Pause, Play } from "lucide-react";
import { formatCompactCount } from "../../core/domain/discoveryModels.ts";
import {
  formatAudioDuration,
  type RingtoneDetailRecord,
} from "../../core/domain/ringtoneModels.ts";
import {
  CardLikeButton,
  CardPriceBadge,
  LikeBurstOverlay,
  useLikeBurst,
} from "../../shared/ui/LikeBurstOverlay.tsx";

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
  const { burstKind, triggerLikeBurst } = useLikeBurst();

  function handleToggleLike() {
    triggerLikeBurst(!isSaved);
    onToggleSave(ringtone);
  }

  return (
    <article
      className={`vignify-bento-card relative flex flex-col gap-2 overflow-hidden px-3 py-2.5 transition${
        isActiveTrack ? " ring-1 ring-purple-400/70" : ""
      }`}
    >
      <LikeBurstOverlay kind={burstKind} />

      <div className="flex items-center justify-between gap-2">
        <span className="truncate text-[10.5px] font-bold text-[#a6add4]">
          {ringtone.creatorHandle}
        </span>
        <CardPriceBadge isFree={ringtone.isFree} priceInr={ringtone.priceInr} />
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => onTogglePlay(ringtone)}
          aria-label={isPlaying ? `Pause ${ringtone.title}` : `Play ${ringtone.title}`}
          aria-pressed={isPlaying}
          className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#7c3aed] to-[#a855f7] text-white shadow-[0_6px_16px_rgba(139,92,246,0.45)] transition-transform active:scale-92"
        >
          {isLoadingAudio && isActiveTrack ? (
            <Loader2 size={17} className="vm-spin" />
          ) : isPlaying ? (
            <Pause size={17} fill="currentColor" />
          ) : (
            <Play size={17} fill="currentColor" />
          )}
        </button>

        <button
          type="button"
          onClick={() => onSelect(ringtone)}
          className="flex min-w-0 flex-1 flex-col items-start gap-0.5 text-left"
        >
          <span className="inline-flex items-center gap-1.5 text-[11px] text-[#a6add4]">
            <span className="inline-flex items-center gap-1 font-semibold text-[#c4b5fd]">
              <Download size={10} />
              {formatCompactCount(ringtone.downloadsCount)}
            </span>
            <span>· {formatAudioDuration(ringtone.durationSeconds)}</span>
            <span>· {ringtone.ringtoneCategory}</span>
          </span>
        </button>

        <button
          type="button"
          onClick={() => onSelect(ringtone)}
          aria-label={`Open ${ringtone.title}`}
          className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-slate-400 transition hover:text-white active:scale-90"
        >
          <ChevronRight size={17} />
        </button>
      </div>

      {isActiveTrack && (
        <div
          className="flex items-end gap-1 px-1 pt-0.5"
          aria-hidden="true"
        >
          {ringtone.waveformPeaks.map((peak, index) => {
            const barFraction = (index + 1) / ringtone.waveformPeaks.length;
            const highlighted = barFraction <= progressRatio;
            return (
              <span
                key={index}
                className="flex-1 rounded-full transition-all"
                style={{
                  height: `${Math.max(5, Math.round(peak * 0.22))}px`,
                  background: highlighted
                    ? "#22d3ee"
                    : "rgba(192, 132, 252, 0.55)",
                }}
              />
            );
          })}
        </div>
      )}

      <div className="flex items-center justify-between gap-2 pt-0.5">
        <button
          type="button"
          onClick={() => onSelect(ringtone)}
          className="min-w-0 flex-1 text-left"
        >
          <strong className="block truncate text-[13.5px] font-bold text-white">
            {ringtone.title}
          </strong>
        </button>

        <CardLikeButton
          isSaved={isSaved}
          likesCount={ringtone.likesCount}
          label={ringtone.title}
          onToggle={handleToggleLike}
        />
      </div>
    </article>
  );
}

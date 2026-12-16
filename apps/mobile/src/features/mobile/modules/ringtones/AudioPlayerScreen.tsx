import { useEffect } from "react";
import {
  ArrowLeft,
  Download,
  Heart,
  Loader2,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  RotateCw,
  Volume2,
} from "lucide-react";
import {
  formatAudioDuration,
  type RingtoneDetailRecord,
} from "../../core/domain/ringtoneModels.ts";
import { MobileButton } from "../../shared/ui/MobileButton.tsx";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner.tsx";
import { useRingtonePlayer } from "./useRingtonePlayer.ts";

type AudioPlayerScreenProps = {
  ringtone: RingtoneDetailRecord;
  isSaved: boolean;
  onBack: () => void;
  onToggleSave: (ringtone: RingtoneDetailRecord) => void;
  onOpenDownload: (detail: RingtoneDetailRecord) => void;
  onOpenSetInstructions: (detail: RingtoneDetailRecord) => void;
};

export function AudioPlayerScreen({
  ringtone,
  isSaved,
  onBack,
  onToggleSave,
  onOpenDownload,
  onOpenSetInstructions,
}: AudioPlayerScreenProps) {
  const player = useRingtonePlayer();
  const isCurrentActive = player.isTrackActive(ringtone.id);
  const isPlaying = player.isTrackPlaying(ringtone.id);

  // Stop background interruption cleanup when exiting player screen cleanly if paused
  useEffect(() => {
    return () => {
      // Audio continues only while playing or pauses automatically via audio-focus
    };
  }, []);

  const totalSec = isCurrentActive
    ? player.snapshot.durationSec || ringtone.durationSeconds
    : ringtone.durationSeconds;
  const elapsedSec = isCurrentActive ? player.snapshot.currentTimeSec : 0;
  const progressRatio = totalSec > 0 ? elapsedSec / totalSec : 0;

  return (
    <section
      className="mobile-content flex flex-col gap-5"
      aria-label={`Audio player for ${ringtone.title}`}
    >
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          aria-label="Go back"
          className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border"
          style={{
            background: "var(--mobile-surface)",
            borderColor: "var(--mobile-border)",
          }}
        >
          <ArrowLeft size={18} />
        </button>
        <span className="text-xs font-extrabold tracking-wide uppercase opacity-75">
          Now Playing Preview
        </span>
        <button
          type="button"
          onClick={() => onToggleSave(ringtone)}
          aria-label={isSaved ? "Unsave ringtone" : "Save ringtone"}
          aria-pressed={isSaved}
          className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border"
          style={{
            background: "var(--mobile-surface)",
            borderColor: isSaved
              ? "rgba(236, 72, 153, 0.55)"
              : "var(--mobile-border)",
          }}
        >
          <Heart
            size={18}
            className={isSaved ? "fill-pink-500 text-pink-400" : undefined}
          />
        </button>
      </div>

      <div
        className="flex flex-col items-center gap-4 rounded-3xl border border-white/15 px-5 py-8 text-center text-white shadow-2xl"
        style={{ background: ringtone.accentGradient }}
      >
        <div className="grid h-20 w-20 place-items-center rounded-3xl border border-white/25 bg-black/30 backdrop-blur-md">
          <Volume2 size={34} />
        </div>

        <div className="space-y-1">
          <h1 className="text-xl font-extrabold tracking-tight">
            {ringtone.title}
          </h1>
          <p className="text-xs text-white/85">
            {ringtone.creatorHandle} · {ringtone.formatLabel}{" "}
            {ringtone.bitrateKbps} kbps
          </p>
        </div>

        <div className="flex w-full items-end gap-1.5 pt-2">
          {ringtone.waveformPeaks.map((peak, index) => {
            const frac = (index + 1) / ringtone.waveformPeaks.length;
            const highlighted = isCurrentActive && frac <= progressRatio;
            return (
              <button
                key={index}
                type="button"
                aria-label={`Seek to ${Math.round(frac * 100)}%`}
                onClick={() => {
                  if (isCurrentActive) {
                    player.seekTo(frac * totalSec);
                  } else {
                    void player.togglePlay(ringtone);
                  }
                }}
                className="flex-1 rounded-full transition-all"
                style={{
                  height: `${Math.max(12, Math.round(peak * 0.6))}px`,
                  background: highlighted
                    ? "#ffffff"
                    : "rgba(255, 255, 255, 0.35)",
                }}
              />
            );
          })}
        </div>

        <div className="w-full space-y-1">
          <input
            type="range"
            min={0}
            max={Math.max(1, totalSec)}
            step={0.2}
            value={elapsedSec}
            aria-label="Seek ringtone position"
            onChange={(e) => {
              const nextSec = Number.parseFloat(e.target.value);
              if (isCurrentActive) {
                player.seekTo(nextSec);
              }
            }}
            className="w-full accent-white"
          />
          <div className="flex items-center justify-between text-[11px] font-bold text-white/85">
            <span>{formatAudioDuration(elapsedSec)}</span>
            <span>{formatAudioDuration(totalSec)}</span>
          </div>
        </div>
      </div>

      {player.snapshot.status === "interrupted" && (
        <MobileFeedbackBanner
          tone="warning"
          message="Playback paused cleanly due to focus loss or audio interruption."
        />
      )}

      {player.snapshot.status === "error" && player.snapshot.errorMessage && (
        <MobileFeedbackBanner
          tone="error"
          message={player.snapshot.errorMessage}
        />
      )}

      <div className="flex items-center justify-center gap-4">
        <button
          type="button"
          onClick={() => {
            if (isCurrentActive) player.seekTo(Math.max(0, elapsedSec - 5));
          }}
          aria-label="Rewind 5 seconds"
          className="grid h-12 w-12 place-items-center rounded-2xl border"
          style={{
            background: "var(--mobile-surface)",
            borderColor: "var(--mobile-border)",
          }}
        >
          <RotateCcw size={18} />
        </button>

        <button
          type="button"
          onClick={() => void player.togglePlay(ringtone)}
          aria-label={isPlaying ? "Pause ringtone" : "Play ringtone"}
          className="grid h-16 w-16 place-items-center rounded-full bg-gradient-to-r from-[#8b5cf6] to-[#c026d3] text-white shadow-xl transition-transform active:scale-95"
        >
          {player.snapshot.status === "loading" && isCurrentActive ? (
            <Loader2 size={26} className="vm-spin" />
          ) : isPlaying ? (
            <Pause size={26} fill="currentColor" />
          ) : (
            <Play size={26} fill="currentColor" />
          )}
        </button>

        <button
          type="button"
          onClick={() => {
            if (isCurrentActive)
              player.seekTo(Math.min(totalSec, elapsedSec + 5));
          }}
          aria-label="Forward 5 seconds"
          className="grid h-12 w-12 place-items-center rounded-2xl border"
          style={{
            background: "var(--mobile-surface)",
            borderColor: "var(--mobile-border)",
          }}
        >
          <RotateCw size={18} />
        </button>

        <button
          type="button"
          aria-pressed={player.snapshot.loop}
          aria-label="Toggle loop"
          onClick={() => player.setLoop(!player.snapshot.loop)}
          className="grid h-12 w-12 place-items-center rounded-2xl border"
          style={{
            background: player.snapshot.loop
              ? "rgba(139, 92, 246, 0.24)"
              : "var(--mobile-surface)",
            borderColor: player.snapshot.loop
              ? "#c084fc"
              : "var(--mobile-border)",
          }}
        >
          <Repeat size={18} />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <MobileButton
          type="button"
          variant="primary"
          fullWidth
          leadingIcon={<Download size={16} />}
          onClick={() => onOpenDownload(ringtone)}
        >
          Download Audio
        </MobileButton>
        <MobileButton
          type="button"
          variant="secondary"
          fullWidth
          leadingIcon={<Volume2 size={16} />}
          onClick={() => onOpenSetInstructions(ringtone)}
        >
          Set Ringtone Guide
        </MobileButton>
      </div>
    </section>
  );
}

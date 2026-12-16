import {
  buildSynthesizedWavBytes,
  type RingtoneDetailRecord,
} from "../domain/ringtoneModels.ts";

export type AudioPlaybackSnapshot = {
  activeTrackId: string | null;
  status: "idle" | "loading" | "playing" | "paused" | "interrupted" | "error";
  currentTimeSec: number;
  durationSec: number;
  loop: boolean;
  errorMessage: string | null;
};

type SnapshotListener = (snapshot: AudioPlaybackSnapshot) => void;

/**
 * Process-wide singleton controller enforcing:
 * 1. Strict one-player-at-a-time rule (playing track B stops track A immediately).
 * 2. Audio-focus / interruption handling (tab hidden / blur / pause events pause playback).
 * 3. Clean play / pause / seek / loop controls for remote audio or synthesized WAV previews.
 */
class RingtoneAudioController {
  private audio: HTMLAudioElement | null = null;
  private activeObjectUrl: string | null = null;
  private listeners = new Set<SnapshotListener>();
  private focusBound = false;

  private snapshot: AudioPlaybackSnapshot = {
    activeTrackId: null,
    status: "idle",
    currentTimeSec: 0,
    durationSec: 0,
    loop: false,
    errorMessage: null,
  };

  private emit() {
    const copy = { ...this.snapshot };
    for (const listener of this.listeners) {
      listener(copy);
    }
  }

  private bindAudioFocusListeners() {
    if (this.focusBound || typeof window === "undefined") return;
    this.focusBound = true;

    const handleInterruption = () => {
      if (this.snapshot.status === "playing") {
        this.pause("interrupted");
      }
    };

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) handleInterruption();
    });
    window.addEventListener("pagehide", handleInterruption);

    if (typeof navigator !== "undefined" && "mediaSession" in navigator) {
      try {
        navigator.mediaSession.setActionHandler("pause", handleInterruption);
        navigator.mediaSession.setActionHandler("stop", () => this.stop());
      } catch {
        // Ignore unsupported MediaSession environments cleanly.
      }
    }
  }

  getSnapshot(): AudioPlaybackSnapshot {
    return { ...this.snapshot };
  }

  subscribe(listener: SnapshotListener): () => void {
    this.listeners.add(listener);
    listener({ ...this.snapshot });
    return () => {
      this.listeners.delete(listener);
    };
  }

  private cleanupAudioElement() {
    if (this.audio) {
      this.audio.pause();
      this.audio.src = "";
      this.audio = null;
    }
    if (this.activeObjectUrl && typeof URL !== "undefined") {
      URL.revokeObjectURL(this.activeObjectUrl);
      this.activeObjectUrl = null;
    }
  }

  async togglePlay(track: RingtoneDetailRecord): Promise<void> {
    this.bindAudioFocusListeners();

    if (
      this.snapshot.activeTrackId === track.id &&
      this.snapshot.status === "playing"
    ) {
      this.pause("paused");
      return;
    }

    if (
      this.snapshot.activeTrackId === track.id &&
      (this.snapshot.status === "paused" ||
        this.snapshot.status === "interrupted") &&
      this.audio
    ) {
      try {
        await this.audio.play();
        this.snapshot = {
          ...this.snapshot,
          status: "playing",
          errorMessage: null,
        };
        this.emit();
        return;
      } catch {
        // Reinitialize cleanly below
      }
    }

    // One-player-at-a-time: tear down previous track before initializing next track
    this.cleanupAudioElement();

    this.snapshot = {
      activeTrackId: track.id,
      status: "loading",
      currentTimeSec: 0,
      durationSec: track.durationSeconds,
      loop: this.snapshot.loop,
      errorMessage: null,
    };
    this.emit();

    if (typeof Audio === "undefined") {
      this.snapshot = {
        ...this.snapshot,
        status: "error",
        errorMessage: "Audio playback unavailable in this environment.",
      };
      this.emit();
      return;
    }

    let playableSrc = track.audioUrl?.trim() || "";
    if (!playableSrc) {
      const wavBytes = buildSynthesizedWavBytes({
        chordFreqsHz: track.synthPreset.chordFreqsHz,
        tempoBpm: track.synthPreset.tempoBpm,
        previewSeconds: Math.min(track.durationSeconds, 12),
      });
      const blob = new Blob([wavBytes.slice().buffer], { type: "audio/wav" });
      playableSrc = URL.createObjectURL(blob);
      this.activeObjectUrl = playableSrc;
    }

    const audioEl = new Audio(playableSrc);
    audioEl.loop = this.snapshot.loop;
    this.audio = audioEl;

    audioEl.addEventListener("loadedmetadata", () => {
      if (this.audio !== audioEl) return;
      this.snapshot = {
        ...this.snapshot,
        durationSec: Number.isFinite(audioEl.duration)
          ? audioEl.duration
          : track.durationSeconds,
      };
      this.emit();
    });

    audioEl.addEventListener("timeupdate", () => {
      if (this.audio !== audioEl) return;
      this.snapshot = {
        ...this.snapshot,
        currentTimeSec: audioEl.currentTime,
      };
      this.emit();
    });

    audioEl.addEventListener("ended", () => {
      if (this.audio !== audioEl || audioEl.loop) return;
      this.snapshot = {
        ...this.snapshot,
        status: "paused",
        currentTimeSec: 0,
      };
      this.emit();
    });

    audioEl.addEventListener("error", () => {
      if (this.audio !== audioEl) return;
      this.snapshot = {
        ...this.snapshot,
        status: "error",
        errorMessage: "Unable to play this audio stream. Tap Play to retry.",
      };
      this.emit();
    });

    try {
      await audioEl.play();
      if (this.audio !== audioEl) return;
      this.snapshot = {
        ...this.snapshot,
        status: "playing",
        errorMessage: null,
      };
      this.emit();
    } catch {
      if (this.audio !== audioEl) return;
      this.snapshot = {
        ...this.snapshot,
        status: "error",
        errorMessage:
          "Audio playback blocked or interrupted. Tap Play to start preview.",
      };
      this.emit();
    }
  }

  pause(reason: "paused" | "interrupted" = "paused") {
    if (this.audio) {
      this.audio.pause();
    }
    if (this.snapshot.status === "playing" || this.snapshot.status === "loading") {
      this.snapshot = { ...this.snapshot, status: reason };
      this.emit();
    }
  }

  stop() {
    this.cleanupAudioElement();
    this.snapshot = {
      activeTrackId: null,
      status: "idle",
      currentTimeSec: 0,
      durationSec: 0,
      loop: this.snapshot.loop,
      errorMessage: null,
    };
    this.emit();
  }

  seekTo(seconds: number) {
    if (!this.audio) return;
    const maxSec = this.snapshot.durationSec || 0;
    const clamped = Math.max(0, Math.min(maxSec, seconds));
    this.audio.currentTime = clamped;
    this.snapshot = { ...this.snapshot, currentTimeSec: clamped };
    this.emit();
  }

  setLoop(enabled: boolean) {
    if (this.audio) {
      this.audio.loop = enabled;
    }
    this.snapshot = { ...this.snapshot, loop: enabled };
    this.emit();
  }
}

export const ringtoneAudioController = new RingtoneAudioController();

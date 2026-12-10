import type { RingtoneSynthProfile } from "@/lib/ringtones-catalog";

export type SynthProfile =
  | RingtoneSynthProfile
  | "synth"
  | "rain"
  | "chime";

const PROFILE_FREQS: Record<
  SynthProfile,
  { freqs: readonly number[]; type: OscillatorType; durationMs: number }
> = {
  electronic: { freqs: [261.63, 329.63, 392, 523.25], type: "sawtooth", durationMs: 3600 },
  edm: { freqs: [293.66, 369.99, 440, 587.33], type: "triangle", durationMs: 3600 },
  epic: { freqs: [146.83, 220, 293.66, 440], type: "triangle", durationMs: 4000 },
  nature: { freqs: [293.66, 369.99, 440, 587.33], type: "sine", durationMs: 3800 },
  rain: { freqs: [293.66, 369.99, 440, 587.33], type: "sine", durationMs: 3800 },
  anime: { freqs: [523.25, 659.25, 783.99, 1046.5], type: "triangle", durationMs: 3400 },
  lofi: { freqs: [246.94, 311.13, 369.99, 493.88], type: "sine", durationMs: 3800 },
  funny: { freqs: [523.25, 587.33, 783.99, 659.25], type: "square", durationMs: 2800 },
  alert: { freqs: [587.33, 880, 1174.66], type: "sine", durationMs: 2600 },
  chime: { freqs: [523.25, 659.25, 783.99, 1046.5], type: "sine", durationMs: 3200 },
  piano: { freqs: [261.63, 329.63, 392, 493.88], type: "sine", durationMs: 4000 },
  synth: { freqs: [220, 277.18, 329.63, 440], type: "triangle", durationMs: 3600 },
};

export function startRingtoneSynthPreview(
  profile: SynthProfile,
  onEnded: () => void,
): () => void {
  let stopped = false;
  let autoStopTimer: number | null = null;
  let audioCtx: AudioContext | null = null;
  const activeOscs: OscillatorNode[] = [];

  const cleanup = () => {
    if (stopped) return;
    stopped = true;
    if (autoStopTimer !== null) {
      window.clearTimeout(autoStopTimer);
      autoStopTimer = null;
    }
    for (const osc of activeOscs) {
      try {
        osc.stop();
      } catch {
        // Ignore already-stopped oscillators
      }
    }
    if (audioCtx) {
      void audioCtx.close().catch(() => {});
      audioCtx = null;
    }
  };

  try {
    const AudioCtx = window.AudioContext;
    if (AudioCtx) {
      const preset = PROFILE_FREQS[profile];
      const ctx = new AudioCtx();
      audioCtx = ctx;

      const master = ctx.createGain();
      master.gain.setValueAtTime(0.055, ctx.currentTime);
      master.connect(ctx.destination);

      const durSec = preset.durationMs / 1000;
      preset.freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const noteGain = ctx.createGain();
        osc.type = idx % 2 === 0 ? preset.type : "sine";
        osc.frequency.setValueAtTime(freq, ctx.currentTime);

        const startOffset = idx * 0.14;
        noteGain.gain.setValueAtTime(0.001, ctx.currentTime);
        noteGain.gain.exponentialRampToValueAtTime(
          0.18,
          ctx.currentTime + startOffset + 0.18,
        );
        noteGain.gain.exponentialRampToValueAtTime(
          0.015,
          ctx.currentTime + Math.max(startOffset + 0.4, durSec - 0.15),
        );

        osc.connect(noteGain);
        noteGain.connect(master);
        osc.start();
        activeOscs.push(osc);
      });

      autoStopTimer = window.setTimeout(() => {
        cleanup();
        onEnded();
      }, preset.durationMs);

      return cleanup;
    }
  } catch {
    // Fall back to timer-only animation if AudioContext is blocked
  }

  const fallbackDur = PROFILE_FREQS[profile].durationMs;
  autoStopTimer = window.setTimeout(() => {
    cleanup();
    onEnded();
  }, fallbackDur);

  return cleanup;
}

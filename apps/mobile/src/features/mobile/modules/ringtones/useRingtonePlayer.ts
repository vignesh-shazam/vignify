import { useEffect, useState } from "react";
import type { RingtoneDetailRecord } from "../../core/domain/ringtoneModels.ts";
import {
  ringtoneAudioController,
  type AudioPlaybackSnapshot,
} from "../../core/services/ringtoneAudioController.ts";

export function useRingtonePlayer() {
  const [snapshot, setSnapshot] = useState<AudioPlaybackSnapshot>(() =>
    ringtoneAudioController.getSnapshot(),
  );

  useEffect(() => {
    return ringtoneAudioController.subscribe(setSnapshot);
  }, []);

  return {
    snapshot,
    isTrackActive: (id: string) => snapshot.activeTrackId === id,
    isTrackPlaying: (id: string) =>
      snapshot.activeTrackId === id && snapshot.status === "playing",
    togglePlay: (track: RingtoneDetailRecord) =>
      ringtoneAudioController.togglePlay(track),
    pause: () => ringtoneAudioController.pause("paused"),
    stop: () => ringtoneAudioController.stop(),
    seekTo: (sec: number) => ringtoneAudioController.seekTo(sec),
    setLoop: (enabled: boolean) => ringtoneAudioController.setLoop(enabled),
  };
}

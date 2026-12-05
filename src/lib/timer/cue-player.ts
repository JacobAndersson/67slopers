import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

import { vibrateCue } from '../../../modules/cue-vibration/src/CueVibrationModule';

import type { Settings } from '../store/types';
import type { Cue } from './cues';

/** Gap between the two pulses on Done: longer than the 150 ms beep and 120 ms buzz so both are distinct. */
const DOUBLE_BEEP_GAP_MS = 220;
/** Length of the Android vibration; a short, firm buzz. */
const TAP_MS = 120;

export type CuePlayer = {
  play: (cue: Cue, settings: Settings) => void;
  release: () => void;
};

/**
 * Plays timer cues. Created when a timer mounts and released when it unmounts, so nothing
 * audio-related runs on the launch path. Sound is one short beep (twice at the end of the
 * workout); vibration is one heavy tap. Every native call is guarded, so a platform without
 * haptics (web) or a failed audio session never breaks the timer.
 */
export function createCuePlayer(): CuePlayer {
  let player: AudioPlayer | null = null;
  let released = false;
  const timers = new Set<ReturnType<typeof setTimeout>>();

  setAudioModeAsync({
    playsInSilentMode: true,
    interruptionMode: 'mixWithOthers',
    shouldPlayInBackground: false,
  }).catch(() => {});

  const ensurePlayer = () => {
    if (player || released) return player;
    try {
      player = createAudioPlayer(require('../../../assets/sounds/beep.wav'), {
        keepAudioSessionActive: true,
      });
    } catch {
      player = null;
    }
    return player;
  };

  const schedule = (fn: () => void, ms: number) => {
    const id = setTimeout(() => {
      timers.delete(id);
      if (!released) fn();
    }, ms);
    timers.add(id);
  };

  const beep = () => {
    if (released) return;
    const p = ensurePlayer();
    if (!p) return;
    Promise.resolve()
      .then(() => p.seekTo(0))
      .then(() => {
        if (!released) p.play();
      })
      .catch(() => {
        // A player that failed to load stays silent.
      });
  };

  // Android files both expo-haptics and React Native's plain vibration under the "touch
  // feedback" setting, which phones with touch vibration off silently drop. The local
  // cue-vibration module tags the buzz as an alarm instead. iOS keeps the Taptic impact.
  const tap = () => {
    if (released) return;
    if (Platform.OS === 'android') {
      try {
        vibrateCue(TAP_MS);
      } catch {
        // No vibrator.
      }
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {});
  };

  return {
    play: (cue, settings) => {
      if (released) return;
      if (settings.sound) {
        beep();
        if (cue === 'done') schedule(beep, DOUBLE_BEEP_GAP_MS);
      }
      if (settings.vibration) {
        tap();
        if (cue === 'done') schedule(tap, DOUBLE_BEEP_GAP_MS);
      }
    },
    release: () => {
      released = true;
      for (const id of timers) clearTimeout(id);
      timers.clear();
      try {
        player?.remove();
      } catch {
        // Already gone.
      }
      player = null;
    },
  };
}

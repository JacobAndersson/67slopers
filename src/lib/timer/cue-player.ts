import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

import { vibrateCue } from '../../../modules/cue-vibration/src/CueVibrationModule';

import type { Settings } from '../store/types';
import type { Cue } from './cues';

/** Gap between the two vibration pulses on Done so both are distinct. */
const DOUBLE_BUZZ_GAP_MS = 220;
/** Android alarm-tagged vibration durations per cue (ms). */
const BUZZ_MS: Record<Cue, number> = {
  hang: 120,
  rest: 70,
  done: 120,
  tick: 35,
};

const SOURCES: Record<Cue, number> = {
  hang: require('../../../assets/sounds/beep.wav'),
  rest: require('../../../assets/sounds/rest.wav'),
  tick: require('../../../assets/sounds/tick.wav'),
  done: require('../../../assets/sounds/done.wav'),
};

export type CuePlayer = {
  play: (cue: Cue, settings: Settings) => void;
  release: () => void;
};

/**
 * Plays timer cues. Created and pre-warmed when a timer mounts (never on the app launch path)
 * and released on unmount, so the very first cue fires with zero player-creation latency.
 * Distinct tones separate Hang (880 Hz), Rest (523 Hz), 3-2-1 countdown ticks (659 Hz short),
 * and Done (ascending chime). Every native call is guarded so platforms without haptics (web)
 * or a failed audio session never break the timer.
 */
export function createCuePlayer(): CuePlayer {
  let released = false;
  const timers = new Set<ReturnType<typeof setTimeout>>();

  setAudioModeAsync({
    playsInSilentMode: true,
    interruptionMode: 'mixWithOthers',
    shouldPlayInBackground: false,
  }).catch(() => {});

  const makePlayer = (cue: Cue): AudioPlayer | null => {
    try {
      return createAudioPlayer(SOURCES[cue], { keepAudioSessionActive: true });
    } catch {
      return null;
    }
  };

  // Pre-warm all four small PCM buffers on timer mount so the opening cue never stutters.
  const players: Record<Cue, AudioPlayer | null> = {
    hang: makePlayer('hang'),
    rest: makePlayer('rest'),
    tick: makePlayer('tick'),
    done: makePlayer('done'),
  };

  const schedule = (fn: () => void, ms: number) => {
    const id = setTimeout(() => {
      timers.delete(id);
      if (!released) fn();
    }, ms);
    timers.add(id);
  };

  const playSound = (cue: Cue) => {
    if (released) return;
    let p = players[cue];
    if (!p) {
      p = makePlayer(cue);
      players[cue] = p;
    }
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
  // cue-vibration module tags the buzz as an alarm instead. iOS uses Taptic impact weights.
  const tap = (cue: Cue) => {
    if (released) return;
    if (Platform.OS === 'android') {
      try {
        vibrateCue(BUZZ_MS[cue]);
      } catch {
        // No vibrator.
      }
      return;
    }
    const style =
      cue === 'tick'
        ? Haptics.ImpactFeedbackStyle.Light
        : cue === 'rest'
          ? Haptics.ImpactFeedbackStyle.Medium
          : Haptics.ImpactFeedbackStyle.Heavy;
    Haptics.impactAsync(style).catch(() => {});
  };

  return {
    play: (cue, settings) => {
      if (released) return;
      if (settings.sound) playSound(cue);
      if (settings.vibration) {
        tap(cue);
        if (cue === 'done') schedule(() => tap('done'), DOUBLE_BUZZ_GAP_MS);
      }
    },
    release: () => {
      released = true;
      for (const id of timers) clearTimeout(id);
      timers.clear();
      for (const key of Object.keys(players) as Cue[]) {
        try {
          players[key]?.remove();
        } catch {
          // Already gone.
        }
        players[key] = null;
      }
    },
  };
}

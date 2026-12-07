import { useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';

import type { Settings } from '../store/types';
import { createCuePlayer } from './cue-player';
import { boundaryIn, countdownTicksIn, cueFor } from './cues';
import * as engine from './engine';

const now = () => performance.now();
/** Natural tick transitions within this window still fire their cue if `setInterval` beat `setTimeout`. */
const TICK_CATCHUP_MS = 500;

/**
 * Plays a cue exactly when the current interval ends. A timeout is scheduled from the engine's
 * own clock whenever the running interval changes (start, tick into the next interval, skip,
 * back, resume, or return to the foreground) and cleared on pause, so the cue lands on the true
 * boundary rather than on the next 100 ms display tick. If the 100 ms tick happens to land a
 * fraction of a millisecond ahead of the timeout, the natural transition still fires the cue
 * once without double-firing.
 */
export function useCues(state: engine.EngineState, settings: Settings) {
  const player = useRef<ReturnType<typeof createCuePlayer> | null>(null);
  const latestSettings = useRef(settings);
  const latestState = useRef(state);
  const firedFrom = useRef<string | null>(null);
  const firedTicks = useRef<Set<string>>(new Set());
  const prevState = useRef(state);
  const [appActive, setAppActive] = useState(AppState.currentState === 'active');

  useEffect(() => {
    latestSettings.current = settings;
    latestState.current = state;
  }, [settings, state]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (next) => {
      setAppActive(next === 'active');
    });
    return () => sub.remove();
  }, []);

  useEffect(() => {
    player.current = createCuePlayer();
    return () => {
      player.current?.release();
      player.current = null;
    };
  }, []);

  const { status, index, phaseStartedAt, pausedTotal } = state;

  // Catch-up: if `useTimer`'s 100 ms tick beat our boundary `setTimeout` by a millisecond,
  // the natural completion of the previous interval still fires its cue once.
  useEffect(() => {
    const prev = prevState.current;
    prevState.current = state;
    if (!appActive || AppState.currentState !== 'active') return;
    if (prev.status !== 'running') return;
    if (state.status !== 'running' && state.status !== 'done') return;
    if (state.index !== prev.index + 1) return;
    const prevInterval = prev.intervals[prev.index];
    const completedNaturally =
      prevInterval &&
      (state.performedMs[prev.index] ?? 0) >= prevInterval.seconds * 1000 &&
      now() - state.phaseStartedAt < TICK_CATCHUP_MS;
    if (!completedNaturally) return;
    const key = `${prev.index}:${prev.phaseStartedAt}`;
    if (firedFrom.current === key) return;
    firedFrom.current = key;
    player.current?.play(cueFor(engine.current(state)), latestSettings.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, index, phaseStartedAt, pausedTotal, appActive]);

  useEffect(() => {
    if (!appActive || AppState.currentState !== 'active') return;
    const delay = boundaryIn(state, now());
    if (delay === null) return;
    const cue = cueFor(engine.next(state));
    const scheduledIndex = index;
    const key = `${index}:${phaseStartedAt}`;
    const id = setTimeout(() => {
      if (AppState.currentState !== 'active') return;
      if (engine.current(latestState.current).phase === 'done') return;
      if (latestState.current.index !== scheduledIndex) return;
      if (firedFrom.current === key) return;
      firedFrom.current = key;
      player.current?.play(cue, latestSettings.current);
      if (__DEV__) {
        const late = boundaryIn(state, now());
        console.log(`cue ${cue} at interval ${index}, ${late === null ? '?' : -late} ms`);
      }
    }, delay);
    return () => clearTimeout(id);
    // The engine state is derived from exactly these fields for scheduling purposes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, index, phaseStartedAt, pausedTotal, appActive]);

  // Optional 3-2-1 countdown ticks during prep/rest intervals leading into a hang.
  useEffect(() => {
    if (!appActive || AppState.currentState !== 'active' || !settings.countdown) return;
    const ticks = countdownTicksIn(state, now());
    if (ticks.length === 0) return;
    const scheduledIndex = index;
    const ids = ticks.map(({ second, delayMs }) => {
      const tickKey = `${index}:${phaseStartedAt}:${second}`;
      return setTimeout(() => {
        if (AppState.currentState !== 'active') return;
        if (!latestSettings.current.countdown) return;
        if (latestState.current.status !== 'running') return;
        if (latestState.current.index !== scheduledIndex) return;
        if (firedTicks.current.has(tickKey)) return;
        firedTicks.current.add(tickKey);
        player.current?.play('tick', latestSettings.current);
      }, delayMs);
    });
    return () => {
      for (const id of ids) clearTimeout(id);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, index, phaseStartedAt, pausedTotal, appActive, settings.countdown]);
}

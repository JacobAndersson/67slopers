import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';

import type { WorkoutTimings } from '../store/types';
import * as engine from './engine';
import { expandWorkout } from './intervals';

/** Small cushion past the integer second boundary so timers never wake a millisecond early. */
const BOUNDARY_CUSHION_MS = 4;
const now = () => performance.now();

/**
 * Drives the pure engine from exact second-boundary timeouts rather than a 10 Hz poll. All timing
 * comes from the monotonic clock, and continuous UI motion (the rising interval fill) runs on the
 * UI thread, so React only re-renders when the displayed second or interval actually changes.
 * `resumeFrom` picks up a run from its checkpoint, paused where it stood.
 */
export function useTimer(timings: WorkoutTimings, resumeFrom?: engine.RunPosition) {
  const intervals = useMemo(() => expandWorkout(timings), [timings]);
  const [state, setState] = useState(() =>
    resumeFrom
      ? engine.restore(intervals, resumeFrom, now())
      : engine.createEngine(intervals, now())
  );
  const [clock, setClock] = useState(now);
  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);
  // Recorded results change with engine state, not with the display clock.
  const results = useMemo(
    () => ({ completedSets: engine.completedSets(state), hangResults: engine.hangResults(state) }),
    [state]
  );

  useEffect(() => {
    if (state.status !== 'running') return;
    let timeoutId: ReturnType<typeof setTimeout> | null = null;

    const schedule = (s: engine.EngineState) => {
      if (s.status !== 'running') return;
      const t = now();
      const durationMs = engine.current(s).seconds * 1000;
      const remainingMs = Math.max(0, durationMs - engine.elapsedMs(s, t));
      const nextStepMs = remainingMs <= 0 ? 0 : Math.ceil(((remainingMs - 1) % 1000) + 1);
      timeoutId = setTimeout(advance, nextStepMs + BOUNDARY_CUSHION_MS);
    };

    const advance = () => {
      const t = now();
      const next = engine.tick(stateRef.current, t);
      stateRef.current = next;
      setState(next);
      setClock(t);
      schedule(next);
    };

    schedule(stateRef.current);
    const sub = AppState.addEventListener('change', (next) => {
      if (next === 'active') {
        if (timeoutId) clearTimeout(timeoutId);
        advance();
      }
    });
    return () => {
      if (timeoutId) clearTimeout(timeoutId);
      sub.remove();
    };
  }, [state.status, state.index, state.phaseStartedAt, state.pausedTotal]);

  const act = useCallback((fn: (s: engine.EngineState, t: number) => engine.EngineState) => {
    const t = now();
    const next = fn(stateRef.current, t);
    stateRef.current = next;
    setState(next);
    setClock(t);
  }, []);

  return {
    status: state.status,
    interval: engine.current(state),
    nextInterval: engine.next(state),
    nextHang: engine.nextHang(state),
    previousHang: engine.previousHang(state),
    /** The raw engine state, for cue scheduling on the same clock. */
    engineState: state,
    remainingSeconds: engine.remainingSeconds(state, clock),
    progress: engine.progress(state, clock),
    completedSets: results.completedSets,
    /** Planned and actual seconds of every hang started so far. */
    hangResults: results.hangResults,
    totalSets: intervals[0]?.setCount ?? 0,
    /** Wall-clock seconds since start, pauses included. Freezes once the timer stops. */
    elapsedSeconds:
      state.status === 'idle'
        ? 0
        : state.status === 'done'
          ? Math.max(0, (state.phaseStartedAt - state.startedAt) / 1000)
          : state.status === 'ended'
            ? Math.max(0, ((state.endedAt ?? clock) - state.startedAt) / 1000)
            : Math.max(0, (clock - state.startedAt) / 1000),
    start: () => act(engine.start),
    pause: () => act(engine.pause),
    resume: () => act(engine.resume),
    skip: () => act(engine.skip),
    back: () => act(engine.back),
    end: () => act(engine.end),
  };
}

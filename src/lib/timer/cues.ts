import type { EngineState } from './engine';
import type { Interval } from './intervals';

/**
 * Distinct cues for the timer:
 * - `hang`: crisp high tone when grabbing the edge
 * - `rest`: softer lower tone when stepping off into rest or prep
 * - `done`: ascending chime when the workout finishes
 * - `tick`: subtle 3-2-1 lead-in tick before a hang begins (optional setting)
 */
export type Cue = 'hang' | 'rest' | 'done' | 'tick';

/** Seconds before a hang at which countdown ticks fire when enabled. */
export const COUNTDOWN_SECONDS = [3, 2, 1] as const;

/**
 * Milliseconds until the current interval ends, on the same monotonic clock the engine uses,
 * or null when nothing should be scheduled: idle, paused, or already finished.
 */
export function boundaryIn(state: EngineState, now: number): number | null {
  if (state.status !== 'running') return null;
  const current = state.intervals[state.index];
  if (!current || current.phase === 'done') return null;
  const end = state.phaseStartedAt + state.pausedTotal + current.seconds * 1000;
  return Math.max(0, end - now);
}

/** The cue for crossing into `next`. */
export function cueFor(next: Interval | undefined): Cue {
  if (!next || next.phase === 'done') return 'done';
  return next.phase === 'hang' ? 'hang' : 'rest';
}

/**
 * Upcoming 3-2-1 countdown ticks (ms from `now`) during a prep or rest that leads into a hang.
 * Only schedules seconds strictly less than the current interval's length so a 3 s rest never
 * collides with its own start cue (it ticks cleanly at 2 and 1).
 */
export function countdownTicksIn(
  state: EngineState,
  now: number
): { second: number; delayMs: number }[] {
  if (state.status !== 'running') return [];
  const current = state.intervals[state.index];
  const next = state.intervals[state.index + 1];
  if (!current || current.phase === 'hang' || current.phase === 'done') return [];
  if (!next || next.phase !== 'hang') return [];
  const end = state.phaseStartedAt + state.pausedTotal + current.seconds * 1000;
  const out: { second: number; delayMs: number }[] = [];
  for (const second of COUNTDOWN_SECONDS) {
    if (second >= current.seconds) continue;
    const delayMs = end - second * 1000 - now;
    if (delayMs > 0) out.push({ second, delayMs });
  }
  return out;
}

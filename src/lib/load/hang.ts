import { getBoard } from '../boards';
import { LB_PER_KG } from '../load';
import type { Load, Session } from '../store/types';
import { expandWorkout } from '../timer/intervals';
import { EXPONENT, REL_FLOOR } from './constants';
import { gripFactor, type Factor, type LoadFlag } from './holds';

export type SessionScore = { points: number; flags: LoadFlag[] };

/** A weight in kg, exactly (not rounded to the half step the pickers use). */
export const toKg = (w: Load) => (w.unit === 'kg' ? w.value : w.value / LB_PER_KG);

const byCompleted = (a: Session, b: Session) =>
  a.completedAt < b.completedAt ? -1 : a.completedAt > b.completedAt ? 1 : 0;

/**
 * Every session's bodyweight in kg: its own, else the nearest earlier session's, else the nearest
 * later one's, else `fallbackKg` (the bodyweight in Settings, which only counts until one session
 * carries a bodyweight of its own). Sessions with none anywhere are left out. One sort and two
 * sweeps.
 */
export function bodyweights(sessions: Session[], fallbackKg?: number): Map<string, number> {
  const ordered = [...sessions].sort(byCompleted);
  const out = new Map<string, number>();
  let last: number | undefined;
  for (const s of ordered) {
    if (s.bodyweight) last = toKg(s.bodyweight);
    if (last !== undefined) out.set(s.id, last);
  }
  let next: number | undefined;
  for (let i = ordered.length - 1; i >= 0; i--) {
    const s = ordered[i];
    if (s.bodyweight) next = toKg(s.bodyweight);
    if (!out.has(s.id) && next !== undefined) out.set(s.id, next);
  }
  if (fallbackKg && fallbackKg > 0) {
    for (const s of ordered) if (!out.has(s.id)) out.set(s.id, fallbackKg);
  }
  return out;
}

/** The bodyweight one session is scored with, in kg. */
export function bodyweightFor(
  session: Session,
  sessions: Session[],
  fallbackKg?: number
): number | undefined {
  if (session.bodyweight) return toKg(session.bodyweight);
  const others = sessions.some((s) => s.id === session.id) ? sessions : [...sessions, session];
  return bodyweights(others, fallbackKg).get(session.id);
}

/**
 * Points for one timer session: Σ seconds hung × (relative load × grip)². One point is one second
 * of two-handed bodyweight hanging on a 20 mm edge. Rest, prep and pauses never count.
 */
export function hangSessionScore(session: Session, bodyweightKg?: number): SessionScore {
  const flags = new Set<LoadFlag>();
  const intervals = expandWorkout(session.snapshot).filter((i) => i.phase === 'hang');
  if (intervals.length === 0) return { points: 0, flags: [] };

  const added = session.load ? toKg(session.load) : 0;
  let rel = 1;
  if (added !== 0) {
    if (bodyweightKg && bodyweightKg > 0) {
      rel = Math.max(REL_FLOOR, (bodyweightKg + added) / bodyweightKg);
    } else {
      flags.add('no-bodyweight');
    }
  }

  // The engine records started hangs in order, so `hangs` is a prefix of the hang intervals.
  // When its planned seconds disagree with the snapshot, trust neither and fall back.
  const hangs = session.hangs;
  const matches =
    !!hangs &&
    hangs.length <= intervals.length &&
    hangs.every((h, k) => h.planned === intervals[k].seconds);
  const share = session.totalSets > 0 ? session.completedSets / session.totalSets : 0;

  const board = getBoard(session.snapshot.board);
  const grips = new Map<string, Factor>();
  let points = 0;
  intervals.forEach((interval, k) => {
    const seconds = matches
      ? Math.min(hangs![k]?.actual ?? 0, interval.seconds)
      : interval.seconds * share;
    if (seconds <= 0) return;
    const key = interval.holds?.join(',') ?? '';
    let grip = grips.get(key);
    if (!grip) {
      grip = gripFactor(board, interval.holds);
      grips.set(key, grip);
    }
    for (const f of grip.flags) flags.add(f);
    points += seconds * (rel * grip.value) ** EXPONENT;
  });
  return { points, flags: [...flags] };
}

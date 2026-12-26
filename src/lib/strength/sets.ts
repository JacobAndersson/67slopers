import type { DayEntry, Exercise, Hand, StrengthSet } from './types';

/** Local calendar date, "2026-12-26". */
export function isoDay(date: Date | string): string {
  const d = new Date(date);
  const two = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
}

/** The part of a set that must match for two sets to be comparable. */
export type Variant = Pick<StrengthSet, 'exerciseId' | 'hand' | 'grip' | 'edgeMm'>;

export const sameVariant = (a: Variant, b: Variant) =>
  a.exerciseId === b.exerciseId && a.hand === b.hand && a.grip === b.grip && a.edgeMm === b.edgeMm;

export const newestFirst = (a: { at: string }, b: { at: string }) =>
  a.at < b.at ? 1 : a.at > b.at ? -1 : 0;

/** What was really held, bodyweight included; undefined when that needs a bodyweight not known. */
export function totalKg(set: StrengthSet, exercise: Exercise): number | undefined {
  if (!exercise.bodyweight) return set.loadKg;
  return set.bodyweightKg === undefined ? undefined : set.bodyweightKg + set.loadKg;
}

/** The heaviest set of a variant that lasted at least `amount`. A longer set counts as well. */
export function bestSet(
  sets: StrengthSet[],
  variant: Variant,
  amount: number
): StrengthSet | undefined {
  let best: StrengthSet | undefined;
  for (const set of sets) {
    if (!sameVariant(set, variant) || set.amount < amount) continue;
    if (!best || set.loadKg > best.loadKg) best = set;
  }
  return best;
}

export type TrendPoint = { day: string; at: string; loadKg: number };

/** The heaviest qualifying set of each day, oldest first. */
export function trend(sets: StrengthSet[], variant: Variant, amount: number): TrendPoint[] {
  const byDay = new Map<string, TrendPoint>();
  for (const set of sets) {
    if (!sameVariant(set, variant) || set.amount < amount) continue;
    const day = isoDay(set.at);
    const top = byDay.get(day);
    if (!top || set.loadKg > top.loadKg) byDay.set(day, { day, at: set.at, loadKg: set.loadKg });
  }
  return [...byDay.values()].sort((a, b) => (a.day < b.day ? -1 : 1));
}

/** Sets grouped by local day, newest day first; sets within a day oldest first. */
export function byDay(sets: StrengthSet[]): { day: string; sets: StrengthSet[] }[] {
  const days = new Map<string, StrengthSet[]>();
  for (const set of [...sets].sort(newestFirst).reverse()) {
    const day = isoDay(set.at);
    const list = days.get(day);
    if (list) list.push(set);
    else days.set(day, [set]);
  }
  return [...days].map(([day, list]) => ({ day, sets: list })).reverse();
}

/** Minutes from the first set of a day to the last. */
export function spanMinutes(sets: { at: string }[]): number {
  if (sets.length === 0) return 0;
  const times = sets.map((s) => Date.parse(s.at));
  return Math.round((Math.max(...times) - Math.min(...times)) / 60_000);
}

/** The other hand's turn after a one-handed set. */
export const nextHand = (hand: Hand): Hand =>
  hand === 'left' ? 'right' : hand === 'right' ? 'left' : 'both';

/** The latest bodyweight from a check-in on or before `day`. */
export function bodyweightOn(days: DayEntry[], day: string): number | undefined {
  let latest: DayEntry | undefined;
  for (const entry of days) {
    if (entry.bodyweightKg === undefined || entry.day > day) continue;
    if (!latest || entry.day > latest.day) latest = entry;
  }
  return latest?.bodyweightKg;
}

import { DOT } from './copy';
import type { Load, Session, WeightUnit } from './store/types';

export const LB_PER_KG = 2.2046226218;

const STEP: Record<WeightUnit, number> = { kg: 2.5, lb: 5 };
const LOAD_MIN: Record<WeightUnit, number> = { kg: -100, lb: -220 };
const LOAD_MAX: Record<WeightUnit, number> = { kg: 150, lb: 330 };
const BW_MIN: Record<WeightUnit, number> = { kg: 25, lb: 55 };
const BW_MAX: Record<WeightUnit, number> = { kg: 200, lb: 440 };

const compareIsoDesc = (a: string, b: string) => (a < b ? 1 : a > b ? -1 : 0);

/** Rounds to a sensible display precision (nearest 0.5 when converting units, up to 2 decimals otherwise). */
function roundClean(value: number, halfStep = false): number {
  if (halfStep) return Math.round(value * 2) / 2;
  return Math.round(value * 100) / 100;
}

/** Formats a finite number without trailing zeros, e.g. `12.5`, `10`, `0`. */
function trimNumber(value: number): string {
  const rounded = roundClean(value);
  if (Object.is(rounded, -0) || rounded === 0) return '0';
  return String(rounded);
}

/** Converts a weight between kg and lb, keeping exact values when units match. */
export function convertWeight(value: number, from: WeightUnit, to: WeightUnit): number {
  if (from === to) return roundClean(value);
  const converted = from === 'kg' ? value * LB_PER_KG : value / LB_PER_KG;
  return roundClean(converted, true);
}

/** Converts a `Load` to `unit` if needed. */
export function loadInUnit(load: Load, unit: WeightUnit): Load {
  if (load.unit === unit) return { value: roundClean(load.value), unit };
  return { value: convertWeight(load.value, load.unit, unit), unit };
}

/** "BW", "+12.5 kg", "−10 kg". */
export function formatLoad(load: Load, displayUnit?: WeightUnit): string {
  const unit = displayUnit ?? load.unit;
  const value = convertWeight(load.value, load.unit, unit);
  if (value === 0) return 'BW';
  const sign = value > 0 ? '+' : '−';
  return `${sign}${trimNumber(Math.abs(value))} ${unit}`;
}

/** "72 kg", "158.5 lb". */
export function formatWeight(weight: Load, displayUnit?: WeightUnit): string {
  const unit = displayUnit ?? weight.unit;
  const value = convertWeight(weight.value, weight.unit, unit);
  return `${trimNumber(Math.abs(value))} ${unit}`;
}

/** Steps load up or down by 2.5 kg / 5 lb, starting from 0 (BW) when unset. */
export function stepLoad(current: Load | undefined, direction: 1 | -1, unit: WeightUnit): Load {
  const base = current ? convertWeight(current.value, current.unit, unit) : 0;
  const next = roundClean(base + direction * STEP[unit]);
  const clamped = Math.min(LOAD_MAX[unit], Math.max(LOAD_MIN[unit], next));
  return { value: clamped === 0 ? 0 : clamped, unit };
}

/** Parses user-entered load ("bw", "0", "+12.5", "-10", "−7.5", "15") or returns null. */
export function parseLoadInput(text: string, unit: WeightUnit): Load | null {
  const clean = text.trim().replace(/,/g, '.').replace(/−/g, '-');
  if (!clean) return null;
  if (/^bw$/i.test(clean)) return { value: 0, unit };
  const stripped = clean.replace(/\s*(kg|lbs?|#)\s*$/i, '');
  if (!/^[+-]?\d+(\.\d+)?$/.test(stripped)) return null;
  const parsed = Number(stripped);
  if (!Number.isFinite(parsed)) return null;
  const clamped = Math.min(LOAD_MAX[unit], Math.max(LOAD_MIN[unit], roundClean(parsed)));
  return { value: clamped === 0 ? 0 : clamped, unit };
}

/** Parses user-entered bodyweight ("72", "158.5") or returns null. */
export function parseBodyweightInput(text: string, unit: WeightUnit): Load | null {
  const clean = text.trim().replace(/,/g, '.');
  if (!clean) return null;
  const stripped = clean.replace(/\s*(kg|lbs?|#)\s*$/i, '');
  if (!/^\d+(\.\d+)?$/.test(stripped)) return null;
  const parsed = Number(stripped);
  if (!Number.isFinite(parsed) || parsed <= 0) return null;
  const clamped = Math.min(BW_MAX[unit], Math.max(BW_MIN[unit], roundClean(parsed)));
  return { value: clamped, unit };
}

/** Recent runs of one workout, newest first. */
export function sessionsForWorkout(sessions: Session[], workoutId: string, limit = 5): Session[] {
  return sessions
    .filter((s) => s.workoutId === workoutId)
    .sort((a, b) => compareIsoDesc(a.completedAt, b.completedAt))
    .slice(0, limit);
}

/** Most recent prior run of a workout (optionally excluding the session just saved). */
export function previousSessionForWorkout(
  sessions: Session[],
  workoutId: string | undefined,
  excludeSessionId?: string
): Session | undefined {
  if (!workoutId) return undefined;
  return sessions
    .filter((s) => s.workoutId === workoutId && s.id !== excludeSessionId)
    .sort((a, b) => compareIsoDesc(a.completedAt, b.completedAt))[0];
}

/** The most recent load logged for a workout, so the next run pre-fills it automatically. */
export function lastLoadForWorkout(
  sessions: Session[],
  workoutId: string | undefined,
  excludeSessionId?: string
): Load | undefined {
  if (!workoutId) return undefined;
  const recent = sessions
    .filter((s) => s.workoutId === workoutId && s.id !== excludeSessionId && s.load !== undefined)
    .sort((a, b) => compareIsoDesc(a.completedAt, b.completedAt))[0];
  return recent?.load;
}

/** Most recently recorded bodyweight across any session. */
export function lastBodyweight(sessions: Session[], excludeSessionId?: string): Load | undefined {
  const recent = sessions
    .filter((s) => s.id !== excludeSessionId && s.bodyweight !== undefined)
    .sort((a, b) => compareIsoDesc(a.completedAt, b.completedAt))[0];
  return recent?.bodyweight;
}

/** One-line comparison against the previous run: "Last time · +12.5 kg · 5/5 sets". */
export function previousRunSummary(previous: Session | undefined, unit: WeightUnit): string | null {
  if (!previous) return null;
  const parts = ['Last time'];
  if (previous.load) parts.push(formatLoad(previous.load, unit));
  parts.push(`${previous.completedSets}/${previous.totalSets} sets`);
  return parts.join(DOT);
}

/** Validates an untrusted load object from JSON backup or storage. */
export function normalizeLoad(value: unknown): Load | undefined {
  if (!value || typeof value !== 'object') return undefined;
  const record = value as { value?: unknown; unit?: unknown };
  if (typeof record.value !== 'number' || !Number.isFinite(record.value)) return undefined;
  if (record.unit !== 'kg' && record.unit !== 'lb') return undefined;
  return { value: roundClean(record.value), unit: record.unit };
}

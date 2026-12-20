/**
 * Every constant of the finger load score, with the row of `docs/load-score.md` ("Evidence for
 * each choice") that backs it. Change a value here and the whole history rescores: nothing is
 * persisted.
 */

/** Intensity exponent: cost per second lies between f^1.6 (grip endurance) and f^4 (7:3 hangs). */
export const EXPONENT = 2;

/** Relative load never drops below this, however much assistance. */
export const REL_FLOOR = 0.1;

/** One hand vs two on the same edge (Vilela 2026: 108.3 vs 54.5 / 56.6 kgf). Unused until a hang records one hand. */
export const HAND_FACTOR = 1.9;

/** Edge depth curve: (20/d)^0.25 from 10 to 40 mm, steeper below, flat above. */
export const EDGE_REF_MM = 20;
export const EDGE_MIN_MM = 6;
export const EDGE_FLAT_MM = 40;
export const EDGE_EXPONENT = 0.25;
export const EDGE_SMALL_MM = 10;
export const EDGE_SMALL_EXPONENT = 0.5;

/** A jug, below the deepest edge (no jug study; the deep-hold anchor). */
export const JUG = 0.65;

/** A sloper: 0.70 of a 20 mm edge, then steeper by angle (Ferrer-Uris 2023, Amca & Arıtan 2015). */
export const SLOPER_BASE = 0.7;
/** Sloper angle (degrees) → multiplier, piecewise linear and clamped at both ends. */
export const SLOPER_ANGLE: readonly (readonly [number, number])[] = [
  [10, 1.0],
  [20, 1.05],
  [30, 1.15],
  [40, 1.45],
];

/** Pocket multiplier by fingers in it, on top of the depth factor. Very low confidence. */
export const POCKET: Readonly<Record<number, number>> = { 1: 2.8, 2: 1.7, 3: 1.2, 4: 1.0 };

/** Board: points per sent try at IRCRA 18 (6B+), a step per IRCRA unit, and a failed try. */
export const BOARD_BASE = 30;
export const IRCRA_REF = 18;
export const GRADE_STEP = 1.056;
export const FAILED_TRY = 0.5;
/** IRCRA by Font grade index (`GRADES` in `src/lib/moonboard/grades.ts`, Saul 2019's table). */
export const IRCRA_BY_GRADE: readonly number[] = [
  14, 15, 16, 17, 18, 19, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29,
];

/** EWMA time constants in days, as α = 1 − e^(−1/τ). */
export const TAU_ACUTE = 7;
export const TAU_CHRONIC = 28;

/** The usual range per week, as multiples of 7 × the chronic average. Descriptive only. */
export const BAND = { low: 0.8, high: 1.3 } as const;
/** Above `high` and up to this is "above your usual"; past it, "well above". */
export const WELL_ABOVE = 1.5;

/** The range shows after 21 days and 6 trained days; "provisional" until 42 days. */
export const GATES = { days: 21, trainedDays: 6, final: 42 } as const;

/** The session note: against the biggest of at least 3 sessions of its kind in the last 30 days. */
export const NOTE = { days: 30, minPrior: 3, biggest: 1.1, twice: 2.0 } as const;

/** The break note: a run of at least 14 untrained days within the last 42. */
export const BREAK = { window: 42, gap: 14 } as const;

import type { BoardId } from '../boards/generated';

/** Timed step kinds: `prep` is the get-ready countdown, `hang` is work, `rest` is passive. */
export type StepKind = 'prep' | 'hang' | 'rest';

export type TimedStep = {
  kind: StepKind;
  seconds: number;
  /** Free text shown on the timer, e.g. "20 mm half crimp". */
  label?: string;
  /** Hold ids on the workout's board for a hang: a mirrored pair or one centre hold. */
  holds?: string[];
};

/**
 * Runs its steps `times` rounds in a row. May contain one more level of repeats, no deeper.
 * Every rest runs, including the final round's.
 */
export type RepeatStep = {
  kind: 'repeat';
  times: number;
  steps: Step[];
};

export type Step = TimedStep | RepeatStep;

/**
 * The canonical, id-free workout structure: an ordered list of steps and repeats. This is what
 * gets persisted, snapshotted on sessions and encoded for sharing. Editors add ids on top; see
 * `src/lib/workout-steps.ts`.
 */
export type WorkoutTimings = {
  /** The hangboard the holds refer to; absent means no board. */
  board?: BoardId;
  steps: Step[];
};

export type Workout = WorkoutTimings & {
  id: string;
  name: string;
  /** What it trains and how to pick the hold or load; copied from a built-in workout. */
  description?: string;
  isPreset: boolean;
  /** ISO timestamps. */
  createdAt: string;
  updatedAt: string;
};

/** How the session felt, graded once it ends. */
export type Feel = 'weak' | 'normal' | 'strong';

export const FEELS: Feel[] = ['weak', 'normal', 'strong'];

/** How a session felt, in words (design decision): stored as weak / normal / strong. */
export const FEEL_LABELS: Record<Feel, string> = {
  weak: 'Off day',
  normal: 'Solid',
  strong: 'Strong',
};

/** Weight unit for added load and bodyweight. */
export type WeightUnit = 'kg' | 'lb';

/** Added weight (> 0), assistance (< 0), or bodyweight (0), in the unit it was entered in. */
export type Load = { value: number; unit: WeightUnit };

/** One hang as it was done: planned seconds, and seconds actually hung (less when skipped). */
export type HangResult = { planned: number; actual: number };

export type Session = {
  id: string;
  /** Absent when the session ran an unsaved (temporary) workout. */
  workoutId?: string;
  workoutName: string;
  /** The workout as it was run, so later edits never rewrite history. */
  snapshot: WorkoutTimings;
  startedAt: string;
  completedAt: string;
  /** Sets whose every hang ran its full length. */
  completedSets: number;
  totalSets: number;
  completed: boolean;
  /** Every hang started, in order. Absent on sessions recorded before this was tracked. */
  hangs?: HangResult[];
  /** Optional added weight (+) or assistance (−); 0 means bodyweight. */
  load?: Load;
  /** Optional bodyweight recorded with the session so historical comparisons stay accurate. */
  bodyweight?: Load;
  feel?: Feel;
  note?: string;
};

/** Device appearance preference; system follows the phone or browser. */
export type AppearancePreference = 'system' | 'light' | 'dark';

/** Timer cues, units and appearance, remembered across workouts. */
export type Settings = {
  sound: boolean;
  vibration: boolean;
  /** Play soft 3-2-1 countdown ticks before each hang starts. */
  countdown: boolean;
  appearance: AppearancePreference;
  weightUnit: WeightUnit;
  /** What the user weighs now. Copied onto each session as it is written, never read back. */
  bodyweight?: Load;
};

export const DEFAULT_SETTINGS: Settings = {
  sound: true,
  vibration: true,
  countdown: false,
  appearance: 'system',
  weightUnit: 'kg',
};

/** Timings to run without saving them first. Lives in memory only. */
export type Draft = {
  name?: string;
  /** Prefill for "Keep this workout?"; defaults to `name` when omitted. */
  saveNameDefault?: string;
  description?: string;
  timings: WorkoutTimings;
  /** The saved workout this is an earlier version of, so the run joins its history. */
  workoutId?: string;
};

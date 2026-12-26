/**
 * The strength log. A set is the unit: flat, timestamped, in kg, and readable without the
 * exercise's history. Everything else (sessions, bests, trends) is derived from the sets.
 */

export type ExerciseGroup = 'fingers' | 'pull' | 'push' | 'other';

export type GripPosition = 'half-crimp' | 'open' | 'full-crimp' | 'drag' | 'pinch';

export type Hand = 'left' | 'right' | 'both';

export type Exercise = {
  id: string;
  name: string;
  group: ExerciseGroup;
  /** What a set is counted in: seconds held, or reps. */
  dose: 'seconds' | 'reps';
  /** True when the load is on top of bodyweight (a weighted pull-up); negative is assistance. */
  bodyweight: boolean;
  /** Each hand is logged as its own set. */
  perHand: boolean;
  createdAt: string;
  /** Taken off the list; its sets stay in the log. */
  archived?: boolean;
};

export type StrengthSet = {
  id: string;
  exerciseId: string;
  /** When the set ended (ISO). The gaps between sets are the rests. */
  at: string;
  hand: Hand;
  /** Finger exercises only. */
  grip?: GripPosition;
  /** Edge depth, or block width for a pinch. */
  edgeMm?: number;
  /** The weight entered: the whole load, or what was added to bodyweight. */
  loadKg: number;
  /** Bodyweight when the set was done, so later changes never rewrite it. */
  bodyweightKg?: number;
  /** Seconds held or reps done, by the exercise's `dose`; 0 is a try that failed. */
  amount: number;
  /** 5 to 10, where 10 is nothing left and 5 means 5 or less. */
  effort?: number;
  /** A repeatable test, done fresh, rather than training. */
  benchmark?: boolean;
  note?: string;
};

/** One calendar day: how it started and how hard it was. Every field is optional. */
export type DayEntry = {
  /** Local date, "2026-12-26". */
  day: string;
  bodyweightKg?: number;
  sleepHours?: number;
  /** 1 (wrecked) to 5 (fresh). */
  recovered?: number;
  /** 0 (none) to 5 (severe). */
  soreness?: number;
  /** 0 (none) to 5 (severe). */
  fingerPain?: number;
  /** The whole strength session, 5 to 10, like a set's effort. */
  sessionEffort?: number;
  /** Climbing that day, only as the fatigue it adds; 0 minutes is a day known to be without. */
  climbMinutes?: number;
  /** How hard the climbing was, 5 to 10. */
  climbEffort?: number;
  note?: string;
};

export const GROUPS: { value: ExerciseGroup; label: string }[] = [
  { value: 'fingers', label: 'Fingers' },
  { value: 'pull', label: 'Pull' },
  { value: 'push', label: 'Push' },
  { value: 'other', label: 'Other' },
];

export const GRIPS: { value: GripPosition; label: string }[] = [
  { value: 'half-crimp', label: 'Half crimp' },
  { value: 'open', label: 'Open' },
  { value: 'full-crimp', label: 'Full crimp' },
  { value: 'drag', label: 'Three-finger drag' },
  { value: 'pinch', label: 'Pinch' },
];

export type ExerciseInput = Omit<Exercise, 'id' | 'createdAt' | 'archived'>;

/** Offered when adding an exercise; nothing is added until it is tapped. */
export const STARTERS: ExerciseInput[] = [
  { name: 'Block lift', group: 'fingers', dose: 'seconds', bodyweight: false, perHand: true },
  { name: 'Weighted hang', group: 'fingers', dose: 'seconds', bodyweight: true, perHand: false },
  { name: 'Weighted pull-up', group: 'pull', dose: 'reps', bodyweight: true, perHand: false },
  { name: 'One-arm lock-off', group: 'pull', dose: 'seconds', bodyweight: true, perHand: true },
  { name: 'Overhead press', group: 'push', dose: 'reps', bodyweight: false, perHand: false },
  { name: 'Wrist curl', group: 'other', dose: 'reps', bodyweight: false, perHand: true },
];

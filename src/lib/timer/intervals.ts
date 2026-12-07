import type { Step, WorkoutTimings } from '../store/types';

export type Phase = 'prep' | 'hang' | 'pause' | 'rest' | 'done';

export type Interval = {
  phase: Phase;
  seconds: number;
  /** 0-based set index across the whole workout, and the total number of sets. */
  setIndex: number;
  setCount: number;
  /** 0-based rep within the set, and reps in that set. */
  repIndex: number;
  repCount: number;
  label?: string;
  /** Hold ids on the workout's board, for hangs that chose them. */
  holds?: string[];
  /** A rest that closes a round of a top-level repeat: the timer calls it Recover. */
  recover?: boolean;
};

const containsHang = (steps: Step[]): boolean =>
  steps.some((s) =>
    s.kind === 'repeat' ? containsHang(s.steps) : s.kind === 'hang' && s.seconds > 0
  );

const containsNestedRepeat = (steps: Step[]): boolean =>
  steps.some((s) => s.kind === 'repeat' && containsHang(s.steps));

/**
 * True when any top-level repeat contains an inner repeat with hangs (sets × reps). In such a
 * workout, a sibling single-level repeat (no inner repeat) acts as 1 set of N reps rather than
 * N separate sets.
 */
export const hasNestedSet = (steps: Step[]): boolean =>
  steps.some((s) => s.kind === 'repeat' && containsNestedRepeat(s.steps));

/**
 * A set is one round of a top-level repeat that contains at least one hang, or a hang that sits
 * outside any repeat. When the workout also has a nested repeat (sets × reps), a single-level
 * top-level repeat counts as 1 set of its reps instead of N separate sets. Prep and rest steps
 * at the top level belong to the set they follow.
 */
export function countSets(steps: Step[]): number {
  const nested = hasNestedSet(steps);
  return steps.reduce(
    (n, s) =>
      n +
      (s.kind === 'repeat'
        ? containsHang(s.steps)
          ? nested && !containsNestedRepeat(s.steps)
            ? 1
            : s.times
          : 0
        : s.kind === 'hang' && s.seconds > 0
          ? 1
          : 0),
    0
  );
}

type Ctx = { depth: number; repIndex: number; repCount: number };

/**
 * Flattens a workout into the exact sequence the timer runs. Repeats unroll round by round;
 * the rounds of a top-level repeat are the sets, the rounds of a repeat inside it are the reps.
 * When the workout contains a nested repeat (sets × reps), any sibling single-level repeat
 * unrolls as 1 set of N reps so its rounds share one set and one progress bar.
 * A rest inside reps becomes a `pause`, any other rest stays `rest`.
 * Zero-length steps are skipped; the list always ends in a zero-length `done`.
 */
export function expandWorkout(timings: WorkoutTimings): Interval[] {
  const nested = hasNestedSet(timings.steps);
  const setCount = countSets(timings.steps);
  const out: Interval[] = [];
  let setIndex = 0;
  let setDone = false;

  // Rests after a set keep that set's index; the next set opens on its first hang or round.
  const openSet = () => {
    if (setDone) {
      setIndex++;
      setDone = false;
    }
  };
  const currentSet = () => Math.min(setIndex, Math.max(0, setCount - 1));

  const walk = (steps: Step[], ctx: Ctx) => {
    for (let stepIndex = 0; stepIndex < steps.length; stepIndex++) {
      const step = steps[stepIndex];
      if (step.kind === 'repeat') {
        const hasHangs = containsHang(step.steps);
        const countsAsSet = ctx.depth === 0 && hasHangs;
        const repsOnlySet = countsAsSet && nested && !containsNestedRepeat(step.steps);
        if (repsOnlySet) {
          openSet();
          for (let r = 0; r < step.times; r++) {
            walk(step.steps, { depth: 2, repIndex: r, repCount: step.times });
          }
          setDone = true;
          continue;
        }
        for (let r = 0; r < step.times; r++) {
          if (ctx.depth === 0) {
            if (countsAsSet) openSet();
            walk(step.steps, { depth: 1, repIndex: 0, repCount: 1 });
            if (countsAsSet) setDone = true;
          } else {
            walk(step.steps, { depth: ctx.depth + 1, repIndex: r, repCount: step.times });
          }
        }
        continue;
      }
      if (ctx.depth === 0 && step.kind === 'hang' && step.seconds > 0) openSet();
      if (step.seconds > 0) {
        const phase: Phase = step.kind === 'rest' && ctx.depth >= 2 ? 'pause' : step.kind;
        const closesSet =
          step.kind === 'rest' &&
          ctx.depth === 1 &&
          containsHang(steps.slice(0, stepIndex)) &&
          !containsHang(steps.slice(stepIndex + 1));
        out.push({
          phase,
          seconds: step.seconds,
          setIndex: currentSet(),
          setCount,
          repIndex: ctx.repIndex,
          repCount: ctx.repCount,
          ...(step.label ? { label: step.label } : {}),
          ...(step.holds?.length ? { holds: step.holds } : {}),
          ...(closesSet ? { recover: true } : {}),
        });
      }
      if (ctx.depth === 0 && step.kind === 'hang' && step.seconds > 0) setDone = true;
    }
  };

  walk(timings.steps, { depth: 0, repIndex: 0, repCount: 1 });

  out.push({
    phase: 'done',
    seconds: 0,
    setIndex: Math.max(0, setCount - 1),
    setCount,
    repIndex: 0,
    repCount: 1,
  });
  return out;
}

/** Total workout length in seconds. */
export function totalSeconds(intervals: Interval[]): number {
  return intervals.reduce((n, i) => n + i.seconds, 0);
}

import { getBoard, getHold } from '../boards';
import { LB_PER_KG } from '../load';
import type { Load, Session } from '../store/types';
import { expandWorkout } from '../timer/intervals';
import { isoDay, newestFirst, spanMinutes, totalKg } from './sets';
import type { DayEntry, Exercise, StrengthSet } from './types';

export type StrengthData = {
  exercises: Exercise[];
  sets: StrengthSet[];
  days: DayEntry[];
  goal: string;
};

type Cell = string | number | boolean | undefined;
type Row = Record<string, Cell>;

const round = (n: number, places = 2) => Math.round(n * 10 ** places) / 10 ** places;
const kg = (load: Load | undefined) =>
  load ? round(load.unit === 'kg' ? load.value : load.value / LB_PER_KG) : undefined;

function csvCell(value: Cell): string {
  const text = value === undefined ? '' : String(value);
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

function csv(columns: string[], rows: Row[]): string {
  const lines = rows.map((row) => columns.map((c) => csvCell(row[c])).join(','));
  return ['```csv', columns.join(','), ...lines, '```'].join('\n');
}

const SET_COLUMNS = [
  'at',
  'day',
  'source',
  'exercise',
  'group',
  'hand',
  'grip',
  'edge_mm',
  'load_kg',
  'bodyweight_kg',
  'total_kg',
  'seconds',
  'planned_seconds',
  'reps',
  'times',
  'rest_seconds',
  'effort',
  'benchmark',
  'note',
];

function setRow(set: StrengthSet, exercise: Exercise, before?: StrengthSet): Row {
  return {
    at: set.at,
    day: isoDay(set.at),
    source: 'log',
    exercise: exercise.name,
    group: exercise.group,
    hand: set.hand,
    grip: set.grip,
    edge_mm: set.edgeMm,
    load_kg: set.loadKg,
    bodyweight_kg: set.bodyweightKg,
    total_kg: totalKg(set, exercise),
    [exercise.dose]: set.amount,
    times: 1,
    rest_seconds:
      before && isoDay(before.at) === isoDay(set.at)
        ? Math.round((Date.parse(set.at) - Date.parse(before.at)) / 1000)
        : undefined,
    effort: set.effort,
    benchmark: set.benchmark ? 'yes' : undefined,
    note: set.note,
  };
}

/**
 * The timer's hangs as rows of the same table. Equal hangs in a row fold into one with a
 * count, so a repeater workout is a few rows. What the timer never asked for stays empty.
 */
function timerRows(session: Session): Row[] {
  if (!session.hangs?.length) return [];
  const board = getBoard(session.snapshot.board);
  const planned = expandWorkout(session.snapshot).filter((i) => i.phase === 'hang');
  const load = kg(session.load) ?? 0;
  const bodyweight = kg(session.bodyweight);
  const rows: Row[] = [];
  session.hangs.forEach((hang, i) => {
    const interval = planned[i];
    const holds = board
      ? (interval?.holds ?? []).map((id) => getHold(board, id)).filter((h) => h !== undefined)
      : [];
    const depths = new Set(holds.map((h) => h.depth ?? undefined));
    const row: Row = {
      at: session.startedAt,
      day: isoDay(session.startedAt),
      source: 'timer',
      exercise: [session.workoutName, interval?.label, holds[0]?.label].filter(Boolean).join(' / '),
      group: 'fingers',
      edge_mm: depths.size === 1 ? [...depths][0] : undefined,
      load_kg: load,
      bodyweight_kg: bodyweight,
      total_kg: bodyweight === undefined ? undefined : round(bodyweight + load),
      seconds: round(hang.actual, 1),
      planned_seconds: hang.planned,
      note: i === 0 ? session.note : undefined,
    };
    const last = rows[rows.length - 1];
    const same =
      last &&
      last.exercise === row.exercise &&
      last.edge_mm === row.edge_mm &&
      last.seconds === row.seconds &&
      last.planned_seconds === row.planned_seconds;
    if (same) last.times = Number(last.times) + 1;
    else rows.push({ ...row, times: 1 });
  });
  return rows;
}

const DAY_COLUMNS = [
  'day',
  'bodyweight_kg',
  'sleep_hours',
  'recovered',
  'soreness',
  'finger_pain',
  'session_effort',
  'climb_minutes',
  'climb_effort',
  'logged_sets',
  'logged_minutes',
  'timer_minutes',
  'finger_seconds',
  'note',
];

function dayRows(data: StrengthData, sessions: Session[], rows: Row[]): Row[] {
  const days = new Set([...data.days.map((d) => d.day), ...rows.map((r) => String(r.day))]);
  return [...days].sort().map((day) => {
    const entry = data.days.find((d) => d.day === day);
    const sets = data.sets.filter((s) => isoDay(s.at) === day);
    const timed = sessions.filter((s) => isoDay(s.startedAt) === day);
    const minutes = timed.reduce(
      (n, s) => n + (Date.parse(s.completedAt) - Date.parse(s.startedAt)) / 60_000,
      0
    );
    const fingerSeconds = rows
      .filter((r) => r.day === day && r.group === 'fingers' && r.seconds !== undefined)
      .reduce((n, r) => n + Number(r.seconds) * Number(r.times), 0);
    return {
      day,
      bodyweight_kg: entry?.bodyweightKg,
      sleep_hours: entry?.sleepHours,
      recovered: entry?.recovered,
      soreness: entry?.soreness,
      finger_pain: entry?.fingerPain,
      session_effort: entry?.sessionEffort,
      climb_minutes: entry?.climbMinutes,
      climb_effort: entry?.climbEffort,
      logged_sets: sets.length,
      logged_minutes: spanMinutes(sets),
      timer_minutes: timed.length ? Math.round(minutes) : 0,
      finger_seconds: round(fingerSeconds, 1),
      note: entry?.note,
    };
  });
}

const GUIDE = `## How to read this

- Weights are kg, lengths mm, times ISO 8601 (UTC). \`day\` is my local date. An empty cell means not recorded, never zero.
- \`source\` is \`log\` for a set I typed in, or \`timer\` for hangs run by the app's hangboard timer. A timer row's \`at\` is the start of its session, \`times\` counts identical hangs in a row, and hand and grip were not asked for. Its load is one value for the whole session.
- \`load_kg\` is what I entered. For exercises marked \`added to bodyweight\` it is on top of bodyweight, and negative is assistance. \`total_kg\` is the full load on the hands. For a one-handed hang it is still bodyweight plus load.
- A set belongs with others only when exercise, hand, grip and edge all match. Longer sets at the same load are better.
- \`effort\` and \`session_effort\` run from 5 to 10, 10 being nothing left; 5 means 5 or less.
- \`recovered\` runs from 1 (wrecked) to 5 (fresh). \`soreness\` and \`finger_pain\` run from 0 (none) to 5 (severe). These three are asked before training, so a day's values reflect the days before it.
- \`benchmark\` marks a repeatable max test done fresh.
- \`logged_minutes\` runs from the first logged set of the day to the last, so it leaves out warming up.
- \`rest_seconds\` is the time since the end of the previous logged set that day, whatever the exercise or hand, and includes doing this set.
- \`seconds\` or \`reps\` of 0 is a try that failed at that load.
- \`climb_minutes\` and \`climb_effort\` (5 to 10) are climbing on the same day, there only for the fatigue it adds. 0 minutes means I know I did not climb.`;

/** The whole log as one text file a language model can read without any other context. */
export function strengthExport(
  data: StrengthData,
  sessions: Session[],
  now = new Date(),
  since?: string
): string {
  const recent = (day: string) => !since || day >= since;
  const exercises = new Map(data.exercises.map((e) => [e.id, e]));
  const sets = data.sets
    .filter((s) => recent(isoDay(s.at)))
    .sort(newestFirst)
    .reverse();
  const timed = sessions.filter((s) => recent(isoDay(s.startedAt)));
  const days = data.days.filter((d) => recent(d.day));
  const rows = [
    ...sets.flatMap((s, i) => {
      const exercise = exercises.get(s.exerciseId);
      return exercise ? [setRow(s, exercise, sets[i - 1])] : [];
    }),
    ...timed.flatMap(timerRows),
  ].sort((a, b) => (String(a.at) < String(b.at) ? -1 : String(a.at) > String(b.at) ? 1 : 0));

  return [
    '# My climbing strength log',
    `Exported ${isoDay(now)}. ${since ? `Covers ${since} onwards.` : 'Covers everything logged.'} Strength training in full, climbing only as minutes and effort.`,
    `## Goal\n\n${data.goal.trim() || 'Not written down yet.'}`,
    GUIDE,
    `## Exercises\n\n${csv(
      ['exercise', 'group', 'counted_in', 'load_is', 'one_hand_at_a_time'],
      data.exercises.map((e) => ({
        exercise: e.name,
        group: e.group,
        counted_in: e.dose,
        load_is: e.bodyweight ? 'added to bodyweight' : 'the whole load',
        one_hand_at_a_time: e.perHand ? 'yes' : 'no',
      }))
    )}`,
    `## Days\n\n${csv(DAY_COLUMNS, dayRows({ ...data, sets, days }, timed, rows))}`,
    `## Sets\n\n${csv(SET_COLUMNS, rows)}`,
    '',
  ].join('\n\n');
}

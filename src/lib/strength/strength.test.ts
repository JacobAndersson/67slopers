import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { Session } from '../store/types';
import { strengthExport, type StrengthData } from './export';
import { bestSet, bodyweightOn, byDay, spanMinutes, totalKg, trend } from './sets';
import type { Exercise, StrengthSet } from './types';
import { formatKg, setLine, variantLine } from './words';

const block: Exercise = {
  id: 'block',
  name: 'Block lift',
  group: 'fingers',
  dose: 'seconds',
  bodyweight: false,
  perHand: true,
  createdAt: '2026-12-01T09:00:00',
};
const pullUp: Exercise = {
  ...block,
  id: 'pull',
  name: 'Pull-up, weighted',
  group: 'pull',
  dose: 'reps',
  bodyweight: true,
  perHand: false,
};

let n = 0;
// Times without a zone are local, so these days hold in any timezone.
const lift = (at: string, loadKg: number, amount = 7, more: Partial<StrengthSet> = {}) =>
  ({
    id: `s${n++}`,
    exerciseId: 'block',
    at,
    hand: 'left',
    grip: 'half-crimp',
    edgeMm: 20,
    loadKg,
    amount,
    ...more,
  }) satisfies StrengthSet;

const sets = [
  lift('2026-12-08T10:10:00', 45),
  lift('2026-12-08T10:00:00', 42.5),
  lift('2026-12-08T10:20:00', 60, 3),
  lift('2026-12-08T10:30:00', 50, 7, { hand: 'right' }),
  lift('2026-12-08T10:40:00', 40, 7, { edgeMm: 15 }),
  lift('2026-12-01T10:00:00', 44, 10),
];
const variant = sets[0];

test('a best only counts sets that match and lasted long enough', () => {
  assert.equal(bestSet(sets, variant, 7)?.loadKg, 45);
  assert.equal(bestSet(sets, variant, 3)?.loadKg, 60);
  assert.equal(bestSet(sets, variant, 10)?.loadKg, 44);
  assert.equal(bestSet(sets, variant, 11), undefined);
});

test('the trend is the top qualifying set of each day, oldest first', () => {
  assert.deepEqual(
    trend(sets, variant, 7).map((p) => [p.day, p.loadKg]),
    [
      ['2026-12-01', 44],
      ['2026-12-08', 45],
    ]
  );
});

test('days run newest first with their sets in order', () => {
  const days = byDay(sets);
  assert.deepEqual(
    days.map((d) => d.day),
    ['2026-12-08', '2026-12-01']
  );
  assert.equal(days[0].sets[0].loadKg, 42.5);
  assert.equal(spanMinutes(days[0].sets), 40);
});

test('total load adds bodyweight only where it hangs from the hands', () => {
  assert.equal(totalKg(sets[0], block), 45);
  assert.equal(totalKg({ ...sets[0], loadKg: 10, bodyweightKg: 72 }, pullUp), 82);
  assert.equal(totalKg({ ...sets[0], loadKg: 10 }, pullUp), undefined);
});

test('bodyweight comes from the latest check-in that has one', () => {
  const days = [
    { day: '2026-12-05', bodyweightKg: 72 },
    { day: '2026-12-09', bodyweightKg: 71 },
    { day: '2026-12-07' },
  ];
  assert.equal(bodyweightOn(days, '2026-12-08'), 72);
  assert.equal(bodyweightOn(days, '2026-12-01'), undefined);
});

test('words', () => {
  assert.equal(formatKg(0, true), 'BW');
  assert.equal(formatKg(-7.5, true), '−7.5 kg');
  assert.equal(setLine(sets[1], block), '42.5 kg × 7 s');
  assert.equal(variantLine(sets[0]), 'Left  ·  20 mm  ·  Half crimp');
});

const data: StrengthData = {
  exercises: [block, pullUp],
  sets: [
    ...sets,
    lift('2026-12-08T11:00:00', 10, 1, {
      exerciseId: 'pull',
      hand: 'both',
      grip: undefined,
      edgeMm: undefined,
      bodyweightKg: 72,
      benchmark: true,
      note: 'easy, clean',
    }),
  ],
  days: [{ day: '2026-12-09', soreness: 0, fingerPain: 2, climbMinutes: 90 }],
  goal: 'Hang one arm on 20 mm',
};
const session: Session = {
  id: 't',
  workoutName: 'Repeaters',
  snapshot: { steps: [{ kind: 'repeat', times: 4, steps: [{ kind: 'hang', seconds: 7 }] }] },
  startedAt: '2026-12-09T10:00:00',
  completedAt: '2026-12-09T10:12:00',
  completedSets: 3,
  totalSets: 4,
  completed: false,
  hangs: [7, 7, 7, 4].map((actual) => ({ planned: 7, actual })),
  load: { value: 22.046226218, unit: 'lb' },
  bodyweight: { value: 70, unit: 'kg' },
};

/** Rows of one section's table, as objects keyed by column. */
function table(text: string, heading: string): Record<string, string>[] {
  const lines = text.split(`## ${heading}\n\n\`\`\`csv\n`)[1].split('\n```')[0].split('\n');
  const cells = (line: string) =>
    [...line.matchAll(/("(?:[^"]|"")*"|[^,]*)(?:,|$)/g)].map((m) => m[1].replace(/^"|"$/g, ''));
  const [header, ...rows] = lines.map(cells);
  return rows.map((row) => Object.fromEntries(header.map((h, i) => [h, row[i]])));
}

test('the export holds every set, and folds equal timer hangs', () => {
  const text = strengthExport(data, [session], new Date('2026-12-10T12:00:00'));
  const rows = table(text, 'Sets');
  assert.equal(rows.length, data.sets.length + 2);
  const pull = rows.find((r) => r.exercise === 'Pull-up, weighted')!;
  assert.equal(pull.total_kg, '82');
  assert.equal(pull.reps, '1');
  assert.equal(pull.seconds, '');
  assert.equal(pull.benchmark, 'yes');
  assert.equal(pull.note, 'easy, clean');
  assert.equal(pull.rest_seconds, '1200');
  assert.equal(rows.find((r) => r.at === '2026-12-08T10:00:00')!.rest_seconds, '');
  const timer = rows.filter((r) => r.source === 'timer');
  assert.deepEqual(
    timer.map((r) => [r.seconds, r.times, r.load_kg, r.total_kg]),
    [
      ['7', '3', '10', '80'],
      ['4', '1', '10', '80'],
    ]
  );
  assert.match(text, /Hang one arm on 20 mm/);
});

test('a day keeps a real zero and leaves the unknown empty', () => {
  const days = table(strengthExport(data, [session]), 'Days');
  const last = days.find((d) => d.day === '2026-12-09')!;
  assert.equal(last.soreness, '0');
  assert.equal(last.climb_minutes, '90');
  assert.equal(last.sleep_hours, '');
  assert.equal(last.finger_seconds, '25');
  assert.equal(last.timer_minutes, '12');
});

test('a start date leaves out older sets', () => {
  const text = strengthExport(data, [session], new Date(), '2026-12-08');
  assert.ok(table(text, 'Sets').every((r) => r.day >= '2026-12-08'));
});

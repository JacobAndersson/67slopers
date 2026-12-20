import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { BoardId } from '../boards';
import type { HangResult, Load, Session, Step } from '../store/types';
import { bodyweightFor, bodyweights, hangSessionScore } from './hang';

const kg = (value: number): Load => ({ value, unit: 'kg' });

/** `sets` × `reps` hangs of `seconds` on `holds`, every hang run to the end unless `hangs` says. */
function session(o: {
  id?: string;
  seconds: number;
  reps?: number;
  sets?: number;
  rest?: number;
  holds?: string[];
  board?: BoardId;
  load?: Load;
  bodyweight?: Load;
  hangs?: HangResult[] | null;
  completedSets?: number;
  completedAt?: string;
}): Session {
  const reps = o.reps ?? 1;
  const sets = o.sets ?? 1;
  const hang: Step = { kind: 'hang', seconds: o.seconds, ...(o.holds ? { holds: o.holds } : {}) };
  const inner: Step[] =
    reps > 1
      ? [{ kind: 'repeat', times: reps, steps: [hang, { kind: 'rest', seconds: 3 }] }]
      : [hang];
  const steps: Step[] = [
    { kind: 'prep', seconds: 10 },
    { kind: 'repeat', times: sets, steps: [...inner, { kind: 'rest', seconds: o.rest ?? 120 }] },
  ];
  const all = Array.from({ length: sets * reps }, () => ({
    planned: o.seconds,
    actual: o.seconds,
  }));
  return {
    id: o.id ?? 's',
    workoutName: 'Test',
    snapshot: { ...(o.board ? { board: o.board } : {}), steps },
    startedAt: '2026-12-01T10:00:00.000Z',
    completedAt: o.completedAt ?? '2026-12-01T10:30:00.000Z',
    completedSets: o.completedSets ?? sets,
    totalSets: sets,
    completed: true,
    ...(o.hangs === null ? {} : { hangs: o.hangs ?? all }),
    ...(o.load ? { load: o.load } : {}),
    ...(o.bodyweight ? { bodyweight: o.bodyweight } : {}),
  };
}

const points = (s: Session, bw?: number) => Math.round(hangSessionScore(s, bw).points);

test('worked examples from docs/load-score.md', () => {
  // Max hangs, 6 × 10 s at +15 kg, 20 mm.
  assert.equal(points(session({ seconds: 10, sets: 6, load: kg(15) }), 70), 88);
  // Repeaters 7:3, 6 sets × 6, bodyweight.
  assert.equal(points(session({ seconds: 7, reps: 6, sets: 6 }), 70), 252);
  // The same on a 15 mm edge (Tension).
  const tension = { board: 'tension-grindstone-mk2' as const };
  // The same on Beastmaker 1000 35° slopers.
  assert.equal(
    points(
      session({
        seconds: 7,
        reps: 6,
        sets: 6,
        board: 'beastmaker-1000',
        holds: ['sloper-35-l', 'sloper-35-r'],
      })
    ),
    209
  );
  // 20 × 10 s with 30 kg assistance.
  assert.equal(points(session({ seconds: 10, sets: 20, load: kg(-30) }), 70), 65);
  // 6 × 10 s bodyweight on the Tension 8 mm edge.
  assert.equal(
    points(session({ seconds: 10, sets: 6, ...tension, holds: ['edge-8-l', 'edge-8-r'] })),
    106
  );
  // 5 × 10 s at +10 kg, Beastmaker 2000 top edges (40 mm + 20 mm).
  assert.equal(
    points(
      session({
        seconds: 10,
        sets: 5,
        load: kg(10),
        board: 'beastmaker-2000',
        holds: ['edge-top-deep-l', 'edge-top-shallow-r'],
      }),
      70
    ),
    55
  );
  // 5 × 10 s at +25 lb, bodyweight 154 lb.
  const lb = session({
    seconds: 10,
    sets: 5,
    load: { value: 25, unit: 'lb' },
    bodyweight: { value: 154, unit: 'lb' },
  });
  assert.equal(points(lb, bodyweightFor(lb, [lb])), 68);
  // Deep 3-finger pocket (45 mm) and shallow 2-finger pocket (25 mm), Beastmaker 1000.
  const bm = { board: 'beastmaker-1000' as const };
  assert.equal(
    points(
      session({ seconds: 10, sets: 6, ...bm, holds: ['pocket-3f-deep-l', 'pocket-3f-deep-r'] })
    ),
    61
  );
  assert.equal(
    points(
      session({
        seconds: 10,
        sets: 6,
        ...bm,
        holds: ['pocket-2f-shallow-l', 'pocket-2f-shallow-r'],
      })
    ),
    155
  );
  // Density hangs, 4 × 30 s on a jug.
  assert.equal(points(session({ seconds: 30, sets: 4, ...bm, holds: ['jug-l', 'jug-r'] })), 51);
});

test('a hang cut short counts the seconds it ran', () => {
  const hangs = [10, 10, 10, 10, 6.3].map((actual) => ({ planned: 10, actual }));
  assert.equal(points(session({ seconds: 10, sets: 5, load: kg(15), hangs }), 70), 68);
});

test('a run ended early scores only the hangs it started', () => {
  const hangs = [{ planned: 10, actual: 10 }];
  assert.equal(points(session({ seconds: 10, sets: 6, hangs })), 10);
  assert.equal(points(session({ seconds: 10, sets: 6, hangs: [] })), 0);
});

test('old sessions without hangs score planned seconds by the share of sets done', () => {
  assert.equal(
    points(session({ seconds: 7, reps: 6, sets: 6, hangs: null, completedSets: 4 })),
    168
  );
});

test('hangs that disagree with the snapshot fall back to the sets done', () => {
  const hangs = [{ planned: 12, actual: 12 }];
  assert.equal(points(session({ seconds: 10, sets: 6, hangs, completedSets: 3 })), 30);
});

test('rest and prep never count, and seconds never exceed the plan', () => {
  const hangs = [{ planned: 10, actual: 14 }];
  assert.equal(points(session({ seconds: 10, sets: 1, rest: 600, hangs })), 10);
});

test('assistance is floored at a tenth of bodyweight', () => {
  const s = session({ seconds: 100, load: kg(-90) });
  assert.equal(hangSessionScore(s, 70).points, 100 * 0.1 ** 2);
});

test('flags: no bodyweight only matters when there is added weight', () => {
  assert.deepEqual(hangSessionScore(session({ seconds: 10, load: kg(10) })).flags, [
    'no-bodyweight',
    'no-hold',
  ]);
  assert.deepEqual(hangSessionScore(session({ seconds: 10 })).flags, ['no-hold']);
  assert.equal(points(session({ seconds: 10, load: kg(10) })), 10);
});

test('bodyweight comes from the session, then the nearest earlier, then the nearest later', () => {
  const a = session({ id: 'a', seconds: 1, completedAt: '2026-11-01T10:00:00Z' });
  const b = session({
    id: 'b',
    seconds: 1,
    completedAt: '2026-11-05T10:00:00Z',
    bodyweight: kg(70),
  });
  const c = session({ id: 'c', seconds: 1, completedAt: '2026-11-09T10:00:00Z' });
  const d = session({
    id: 'd',
    seconds: 1,
    completedAt: '2026-11-12T10:00:00Z',
    bodyweight: { value: 165, unit: 'lb' },
  });
  const all = [d, a, c, b];
  const weights = bodyweights(all);
  assert.equal(weights.get('a'), 70);
  assert.equal(weights.get('b'), 70);
  assert.equal(weights.get('c'), 70);
  assert.equal(Number(weights.get('d')!.toFixed(2)), 74.84);
  assert.equal(bodyweightFor(c, all), 70);
  assert.equal(bodyweights([a]).get('a'), undefined);
  // The Settings weight reaches only sessions that no logged weight does.
  assert.equal(bodyweights([a], 80).get('a'), 80);
  assert.equal(bodyweightFor(a, [a], 80), 80);
  assert.deepEqual([...bodyweights(all, 80)], [...weights]);
});

test('a workout without hangs scores nothing', () => {
  const s = session({ seconds: 10 });
  s.snapshot = { steps: [{ kind: 'rest', seconds: 60 }] };
  assert.deepEqual(hangSessionScore(s, 70), { points: 0, flags: [] });
});

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { expandWorkout } from './intervals';
import { nextUp } from './next-up';

const intervals = expandWorkout({
  steps: [
    { kind: 'prep', seconds: 10 },
    {
      kind: 'repeat',
      times: 2,
      steps: [
        {
          kind: 'repeat',
          times: 2,
          steps: [
            { kind: 'hang', seconds: 7 },
            { kind: 'rest', seconds: 3 },
          ],
        },
        { kind: 'rest', seconds: 180 },
      ],
    },
  ],
});

const at = (index: number) => nextUp(intervals, index);

test('lists the run this file expects', () => {
  assert.deepEqual(
    intervals.map((i) => i.phase),
    [
      'prep',
      'hang',
      'pause',
      'hang',
      'pause',
      'rest',
      'hang',
      'pause',
      'hang',
      'pause',
      'rest',
      'done',
    ]
  );
});

test('Get ready names the first hang', () => {
  assert.deepEqual(at(0), { label: 'Next', value: 'Hang 7 s' });
});

test('says nothing while hang and short rest alternate', () => {
  assert.equal(at(1), null);
  assert.equal(at(2), null);
});

test('announces the long rest on the last hang of a set, and through the short rest after it', () => {
  assert.deepEqual(at(3), { label: 'Next', value: 'Recover 3:00' });
  assert.deepEqual(at(4), { label: 'Next', value: 'Recover 3:00' });
});

test('names the coming set during the long rest', () => {
  assert.deepEqual(at(5), { label: 'Next', value: 'Set 2 of 2' });
});

test('names the hang when the grip changes within a set', () => {
  const grips = expandWorkout({
    board: 'beastmaker-1000',
    steps: [
      {
        kind: 'repeat',
        times: 1,
        steps: [
          { kind: 'hang', seconds: 7, holds: ['a'] },
          { kind: 'rest', seconds: 30 },
          { kind: 'hang', seconds: 7, holds: ['b'] },
        ],
      },
    ],
  });
  assert.deepEqual(nextUp(grips, 1), { label: 'Next', value: 'Hang 7 s' });
});

test('names the last rest before the end, then says Done', () => {
  assert.equal(at(6), null);
  assert.deepEqual(at(8), { label: 'Next', value: 'Recover 3:00' });
  assert.deepEqual(at(9), { label: 'Next', value: 'Recover 3:00' });
  assert.deepEqual(at(10), { label: 'Next', value: 'Done' });
});

test('a rest followed by another rest names that rest, never what comes after it', () => {
  const rests = expandWorkout({
    steps: [
      {
        kind: 'repeat',
        times: 2,
        steps: [
          { kind: 'hang', seconds: 10 },
          { kind: 'rest', seconds: 10 },
          { kind: 'rest', seconds: 90 },
        ],
      },
      { kind: 'rest', seconds: 100 },
    ],
  });
  assert.deepEqual(
    rests.map((_, i) => nextUp(rests, i)?.value ?? null),
    [null, 'Recover 1:30', 'Set 2 of 2', 'Recover 10 s', 'Recover 1:30', 'Rest 1:40', 'Done', null]
  );
});

test('single hangs with a rest after each are their own pattern', () => {
  const single = expandWorkout({
    steps: [
      {
        kind: 'repeat',
        times: 3,
        steps: [
          { kind: 'hang', seconds: 10 },
          { kind: 'rest', seconds: 180 },
        ],
      },
    ],
  });
  assert.equal(nextUp(single, 0), null);
  assert.deepEqual(nextUp(single, 1), { label: 'Next', value: 'Set 2 of 3' });
});

test('a set of grips: the short rest before Recover names Recover, not the grip after it', () => {
  // The shape of a real workout: per set, three reps on each of three grips, then a long rest;
  // after the sets, a block of reps on another grip.
  const hang = (label: string, holds: string[]) => ({
    kind: 'hang' as const,
    seconds: 10,
    label,
    holds,
  });
  const reps = (h: ReturnType<typeof hang>) => ({
    kind: 'repeat' as const,
    times: 3,
    steps: [h, { kind: 'rest' as const, seconds: 10 }],
  });
  const run = expandWorkout({
    board: 'beastmaker-1000',
    steps: [
      { kind: 'prep', seconds: 10 },
      {
        kind: 'repeat',
        times: 2,
        steps: [
          reps(hang('4 fingers', ['edge-large-l', 'edge-large-r'])),
          reps(hang('Ring + long finger', ['pocket-2f-deep-l', 'pocket-2f-deep-r'])),
          reps(hang('Index + long finger', ['pocket-2f-deep-l', 'pocket-2f-deep-r'])),
          { kind: 'rest', seconds: 90 },
        ],
      },
      reps(hang('Sloper', ['sloper-20'])),
      {
        kind: 'repeat',
        times: 3,
        steps: [
          { kind: 'hang', seconds: 20 },
          { kind: 'rest', seconds: 15 },
        ],
      },
    ],
  });
  const next = (i: number) => nextUp(run, i)?.value ?? null;
  const recover = run.findIndex((i) => i.recover);
  assert.equal(run[recover].seconds, 90);
  // The last hang of the set, and the short rest after it, both name the Recover.
  assert.equal(next(recover - 2), 'Recover 1:30');
  assert.equal(next(recover - 1), 'Recover 1:30');
  assert.equal(next(recover), 'Set 2 of 4 · 4 fingers');
  // The same pocket used with other fingers is news.
  assert.equal(next(recover - 7), 'Hang 10 s · Index + long finger');
  // The short rest that leads straight into a new set names the set.
  const lastRecover = run.findLastIndex((i) => i.recover);
  const intoNewSet = run.findIndex(
    (i, k) => k > lastRecover && i.phase === 'pause' && run[k + 1]?.setIndex !== i.setIndex
  );
  assert.equal(next(lastRecover), 'Set 3 of 4 · Sloper');
  assert.equal(run[intoNewSet + 1].seconds, 20);
  assert.equal(next(intoNewSet), 'Set 4 of 4');
});

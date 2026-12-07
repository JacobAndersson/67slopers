import assert from 'node:assert/strict';
import { test } from 'node:test';

import { boundaryIn, countdownTicksIn, cueFor } from './cues';
import { createEngine, end, pause, resume, skip, start, tick } from './engine';
import { expandWorkout } from './intervals';

const intervals = expandWorkout({
  steps: [
    { kind: 'prep', seconds: 5 },
    {
      kind: 'repeat',
      times: 2,
      steps: [
        { kind: 'hang', seconds: 7 },
        { kind: 'rest', seconds: 3 },
      ],
    },
  ],
});

test('boundaryIn counts down on the engine clock and pauses with it', () => {
  const idle = createEngine(intervals, 1000);
  assert.equal(boundaryIn(idle, 1000), null, 'nothing before start');

  const running = start(idle, 1000);
  assert.equal(boundaryIn(running, 1000), 5000);
  assert.equal(boundaryIn(running, 3000), 3000);

  const paused = pause(running, 3000);
  assert.equal(boundaryIn(paused, 4000), null, 'nothing while paused');

  const resumed = resume(paused, 6000);
  assert.equal(boundaryIn(resumed, 6000), 3000, 'the pause did not eat the remaining time');
  assert.equal(boundaryIn(resumed, 8500), 500);
});

test('boundaryIn follows skips and ticks into later intervals', () => {
  const running = start(createEngine(intervals, 0), 0);
  const skipped = skip(running, 2000);
  assert.equal(boundaryIn(skipped, 2000), 7000, 'the hang starts at the skip');

  // Ticking exactly past the prep lands on the hang with a full 7 s left.
  const ticked = tick(running, 5000);
  assert.equal(ticked.index, 1);
  assert.equal(boundaryIn(ticked, 5000), 7000);
  assert.equal(boundaryIn(ticked, 5250), 6750);

  assert.equal(boundaryIn(end(running, 100), 100), null, 'nothing once ended');
  const last = { ...running, index: intervals.length - 1 };
  assert.equal(boundaryIn(last, 100), null, 'nothing on the done interval');
});

test('cueFor distinguishes hang, rest, and done intervals', () => {
  assert.equal(cueFor(intervals[0]), 'rest');
  assert.equal(cueFor(intervals[1]), 'hang');
  assert.equal(cueFor(intervals[2]), 'rest');
  assert.equal(cueFor(intervals.at(-1)), 'done');
  assert.equal(cueFor(undefined), 'done');
});

test('countdownTicksIn schedules 3-2-1 before hangs and avoids colliding with 3 s rest start', () => {
  const idle = createEngine(intervals, 1000);
  assert.deepEqual(countdownTicksIn(idle, 1000), []);

  // 5 s prep leading into a hang: ticks at 3, 2, 1 s left.
  const running = start(idle, 1000);
  assert.deepEqual(countdownTicksIn(running, 1000), [
    { second: 3, delayMs: 2000 },
    { second: 2, delayMs: 3000 },
    { second: 1, delayMs: 4000 },
  ]);
  // Halfway through: only remaining ticks are scheduled.
  assert.deepEqual(countdownTicksIn(running, 3500), [
    { second: 2, delayMs: 500 },
    { second: 1, delayMs: 1500 },
  ]);
  assert.deepEqual(countdownTicksIn(pause(running, 2000), 2000), []);

  // During the hang itself: no countdown ticks.
  const inHang = tick(running, 6000);
  assert.equal(inHang.intervals[inHang.index].phase, 'hang');
  assert.deepEqual(countdownTicksIn(inHang, 6000), []);

  // During a 3 s rest before the second hang: ticks at 2 and 1 only (never 3 at t=0).
  const inShortRest = tick(inHang, 13000);
  assert.equal(inShortRest.intervals[inShortRest.index].phase, 'rest');
  assert.deepEqual(countdownTicksIn(inShortRest, 13000), [
    { second: 2, delayMs: 1000 },
    { second: 1, delayMs: 2000 },
  ]);

  // Final rest leading into Done: no countdown ticks.
  const inSecondHang = tick(inShortRest, 16000);
  const inFinalRest = tick(inSecondHang, 23000);
  assert.equal(inFinalRest.intervals[inFinalRest.index].phase, 'rest');
  assert.equal(inFinalRest.intervals[inFinalRest.index + 1].phase, 'done');
  assert.deepEqual(countdownTicksIn(inFinalRest, 23000), []);
});

import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  convertWeight,
  formatLoad,
  formatWeight,
  lastBodyweight,
  lastLoadForWorkout,
  normalizeLoad,
  parseBodyweightInput,
  parseLoadInput,
  previousRunSummary,
  previousSessionForWorkout,
  sessionsForWorkout,
  stepLoad,
} from './load';
import type { Session } from './store/types';

function makeSession(overrides: Partial<Session> & { id: string }): Session {
  return {
    workoutId: 'w1',
    workoutName: 'Max hangs',
    snapshot: { steps: [{ kind: 'hang', seconds: 10 }] },
    startedAt: '2026-11-01T10:00:00.000Z',
    completedAt: '2026-11-01T10:15:00.000Z',
    completedSets: 5,
    totalSets: 5,
    completed: true,
    ...overrides,
  };
}

test('formatLoad formats bodyweight, added weight, assistance, and unit conversion cleanly', () => {
  assert.equal(formatLoad({ value: 0, unit: 'kg' }), 'BW');
  assert.equal(formatLoad({ value: 0, unit: 'lb' }, 'kg'), 'BW');
  assert.equal(formatLoad({ value: 12.5, unit: 'kg' }), '+12.5 kg');
  assert.equal(formatLoad({ value: 10, unit: 'kg' }), '+10 kg');
  assert.equal(formatLoad({ value: -10, unit: 'kg' }), '−10 kg');
  assert.equal(formatLoad({ value: 25, unit: 'lb' }, 'lb'), '+25 lb');
  assert.equal(formatLoad({ value: 10, unit: 'kg' }, 'lb'), '+22 lb');
  assert.equal(formatWeight({ value: 72, unit: 'kg' }), '72 kg');
  assert.equal(formatWeight({ value: 72, unit: 'kg' }, 'lb'), '158.5 lb');
});

test('convertWeight preserves exact value when units match and rounds to 0.5 across units', () => {
  assert.equal(convertWeight(12.25, 'kg', 'kg'), 12.25);
  assert.equal(convertWeight(20, 'kg', 'lb'), 44);
  assert.equal(convertWeight(44, 'lb', 'kg'), 20);
});

test('stepLoad steps cleanly in kg and lb and clamps bounds', () => {
  assert.deepEqual(stepLoad(undefined, 1, 'kg'), { value: 2.5, unit: 'kg' });
  assert.deepEqual(stepLoad(undefined, -1, 'kg'), { value: -2.5, unit: 'kg' });
  assert.deepEqual(stepLoad({ value: 10, unit: 'kg' }, 1, 'kg'), { value: 12.5, unit: 'kg' });
  assert.deepEqual(stepLoad({ value: 10, unit: 'lb' }, 1, 'lb'), { value: 15, unit: 'lb' });
  assert.deepEqual(stepLoad({ value: 150, unit: 'kg' }, 1, 'kg'), { value: 150, unit: 'kg' });
  assert.deepEqual(stepLoad({ value: -100, unit: 'kg' }, -1, 'kg'), { value: -100, unit: 'kg' });
});

test('parseLoadInput and parseBodyweightInput handle signed decimals, BW, and junk', () => {
  assert.deepEqual(parseLoadInput('bw', 'kg'), { value: 0, unit: 'kg' });
  assert.deepEqual(parseLoadInput('0', 'kg'), { value: 0, unit: 'kg' });
  assert.deepEqual(parseLoadInput('+12,5 kg', 'kg'), { value: 12.5, unit: 'kg' });
  assert.deepEqual(parseLoadInput('−7.5', 'kg'), { value: -7.5, unit: 'kg' });
  assert.equal(parseLoadInput('', 'kg'), null);
  assert.equal(parseLoadInput('abc', 'kg'), null);

  assert.deepEqual(parseBodyweightInput('72.5 kg', 'kg'), { value: 72.5, unit: 'kg' });
  assert.deepEqual(parseBodyweightInput('10', 'kg'), { value: 25, unit: 'kg' });
  assert.equal(parseBodyweightInput('-5', 'kg'), null);
});

test('history helpers find remembered load, bodyweight, and previous run summary', () => {
  const s1 = makeSession({
    id: 's1',
    completedAt: '2026-11-01T10:00:00.000Z',
    load: { value: 10, unit: 'kg' },
    bodyweight: { value: 71, unit: 'kg' },
    completedSets: 4,
  });
  const s2 = makeSession({
    id: 's2',
    completedAt: '2026-11-05T10:00:00.000Z',
    load: { value: 12.5, unit: 'kg' },
    completedSets: 5,
  });
  const s3 = makeSession({
    id: 's3',
    completedAt: '2026-11-08T10:00:00.000Z',
    completedSets: 5,
  });
  const other = makeSession({
    id: 'o1',
    workoutId: 'w2',
    completedAt: '2026-11-09T10:00:00.000Z',
    load: { value: 20, unit: 'kg' },
  });
  const all = [s1, s3, other, s2];

  assert.deepEqual(lastLoadForWorkout(all, 'w1'), { value: 12.5, unit: 'kg' });
  assert.deepEqual(lastLoadForWorkout(all, 'w1', 's2'), { value: 10, unit: 'kg' });
  assert.deepEqual(lastBodyweight(all), { value: 71, unit: 'kg' });
  assert.equal(previousSessionForWorkout(all, 'w1', 's3')?.id, 's2');
  assert.deepEqual(
    sessionsForWorkout(all, 'w1', 2).map((s) => s.id),
    ['s3', 's2']
  );
  assert.equal(previousRunSummary(s2, 'kg'), 'Last time  ·  +12.5 kg  ·  5/5 sets');
  assert.equal(previousRunSummary(undefined, 'kg'), null);
});

test('normalizeLoad rejects malformed payloads', () => {
  assert.deepEqual(normalizeLoad({ value: 12.5, unit: 'kg' }), { value: 12.5, unit: 'kg' });
  assert.equal(normalizeLoad({ value: Number.NaN, unit: 'kg' }), undefined);
  assert.equal(normalizeLoad({ value: 10, unit: 'stone' }), undefined);
  assert.equal(normalizeLoad(null), undefined);
});

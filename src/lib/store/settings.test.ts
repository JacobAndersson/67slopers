import assert from 'node:assert/strict';
import { test } from 'node:test';
import { normalizeSettings } from './settings';
import { DEFAULT_SETTINGS } from './types';

test('missing settings use defaults', () => {
  for (const value of [undefined, null, {}, false])
    assert.deepEqual(normalizeSettings(value), DEFAULT_SETTINGS);
});
test('old and partial settings preserve false without losing new defaults', () => {
  assert.deepEqual(normalizeSettings({ sound: false, vibration: false }), {
    sound: false,
    vibration: false,
    countdown: false,
    appearance: 'system',
    weightUnit: 'kg',
  });
  // Gen Z mode was removed; a stored flag is dropped on load.
  assert.deepEqual(normalizeSettings({ genZMode: true }), DEFAULT_SETTINGS);
  assert.deepEqual(normalizeSettings({ sound: 'false' }), DEFAULT_SETTINGS);
  assert.equal(normalizeSettings({ appearance: 'dark' }).appearance, 'dark');
  assert.equal(normalizeSettings({ appearance: 'unknown' }).appearance, 'system');
  assert.equal(normalizeSettings({ countdown: true }).countdown, true);
  assert.equal(normalizeSettings({ weightUnit: 'lb' }).weightUnit, 'lb');
  assert.equal(normalizeSettings({ weightUnit: 'stones' }).weightUnit, 'kg');
  assert.deepEqual(normalizeSettings({ bodyweight: { value: 72, unit: 'kg' } }).bodyweight, {
    value: 72,
    unit: 'kg',
  });
  for (const bodyweight of [72, { value: 0, unit: 'kg' }, { value: 72, unit: 'st' }])
    assert.equal('bodyweight' in normalizeSettings({ bodyweight }), false);
});

test('versions 1–4 preserve records and initialize the new preference', async () => {
  const { migrateStore } = await import('./migrate');
  for (const version of [1, 2, 3, 4]) {
    const workout = { id: 'saved', name: 'Test', steps: [{ kind: 'hang', seconds: 7 }] };
    const session = { id: 'session', snapshot: workout };
    const result = migrateStore(
      { workouts: [workout], sessions: [session], settings: { sound: false, vibration: false } },
      version
    );
    assert.deepEqual(result.settings, {
      sound: version === 1,
      vibration: version === 1,
      countdown: false,
      appearance: 'system',
      weightUnit: 'kg',
    });
    assert.equal((result.workouts as (typeof workout)[])[0].id, 'saved');
    assert.equal((result.sessions as (typeof session)[])[0].snapshot.steps[0].seconds, 7);
    if (version === 4) assert.equal((result.workouts as (typeof workout)[])[0], workout);
  }
});

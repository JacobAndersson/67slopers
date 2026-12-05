import assert from 'node:assert/strict';
import { test } from 'node:test';

import { LAYOUTS, getHoldSet } from './boards';
import { describeHold, holdAt, holdsForLayout } from './hold-map';
import { benchmarks } from './problems';

test('every MoonBoard layout has a valid, non-empty hold map matching its hold sets', () => {
  for (const layout of LAYOUTS) {
    const holds = holdsForLayout(layout.id);
    assert.ok(holds.length >= 100, `${layout.id} should have its bolted holds`);
    const seen = new Set<string>();
    for (const h of holds) {
      assert.ok(!seen.has(h.coord), `duplicate coord ${h.coord} in ${layout.id}`);
      seen.add(h.coord);
      assert.ok(h.row >= 0 && h.row < layout.rows, `row out of range for ${h.coord}`);
      assert.ok(
        layout.holdSets.includes(h.set),
        `set ${h.set} at ${h.coord} is not part of ${layout.id}`
      );
      assert.ok(getHoldSet(h.set), `hold set ${h.set} exists`);
    }
  }
});

test('holdAt normalises case and describeHold names set, colour, shape and orientation', () => {
  const h = holdAt('2016', 'h7');
  assert.ok(h);
  assert.equal(h.coord, 'H7');
  assert.equal(h.set, 0); // Original School Holds (Yellow)
  assert.equal(h.direction, 'SE');
  const desc = describeHold('2016', 'H7');
  assert.ok(desc?.includes('Original School Holds'));
  assert.ok(desc?.includes('Yellow'));
  assert.ok(desc?.includes('SE'));
});

test('every local benchmark hold exists in its layout hold map', () => {
  for (const layout of LAYOUTS) {
    for (const angle of layout.angles) {
      const list = benchmarks(`${layout.id}-${angle}`);
      if (list.length === 0) continue; // fresh clone without third-party benchmarks
      for (const p of list) {
        for (const coord of [...p.start, ...p.hold, ...p.finish]) {
          assert.ok(
            holdAt(layout.id, coord),
            `benchmark ${p.id} (${p.name}) hold ${coord} missing in ${layout.id}`
          );
        }
      }
    }
  }
});

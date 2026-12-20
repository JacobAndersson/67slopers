import assert from 'node:assert/strict';
import { test } from 'node:test';

import { getBoard, getHold, type Hold } from '../boards';
import { edgeFactor, gripFactor, holdFactor, sloperFactor } from './holds';

const near = (actual: number, expected: number, digits = 3) =>
  assert.equal(Number(actual.toFixed(digits)), expected, `${actual} ≠ ${expected}`);

const hold = (over: Partial<Hold>): Hold => ({
  id: 'h',
  label: 'Hold',
  side: 'center',
  row: 2,
  pair: null,
  type: 'edge',
  fingers: 4,
  depth: 20,
  angle: null,
  box: { x: 0, y: 0, w: 0, h: 0 },
  overlay: { x: 0, y: 0, w: 0, h: 0 },
  ...over,
});

test('edge factor follows the doc at every listed depth', () => {
  near(edgeFactor(5), 1.535);
  near(edgeFactor(6), 1.535);
  near(edgeFactor(8), 1.33);
  near(edgeFactor(10), 1.189);
  near(edgeFactor(15), 1.075);
  near(edgeFactor(20), 1);
  near(edgeFactor(30), 0.904);
  near(edgeFactor(40), 0.841);
  near(edgeFactor(55), 0.841);
});

test('edge factor is continuous where its pieces meet', () => {
  for (const d of [10, 40]) {
    assert.ok(Math.abs(edgeFactor(d - 1e-9) - edgeFactor(d)) < 1e-6, `jump at ${d} mm`);
  }
});

test('sloper angle interpolates and clamps', () => {
  near(sloperFactor(0), 1);
  near(sloperFactor(20), 1.05);
  near(sloperFactor(25), 1.1);
  near(sloperFactor(35), 1.3);
  near(sloperFactor(45), 1.45);
  near(sloperFactor(null), 1);
});

test('holds by type', () => {
  near(holdFactor(hold({ type: 'pocket', fingers: 4, depth: 20 })).value, 1);
  near(holdFactor(hold({ type: 'pocket', fingers: 3, depth: 20 })).value, 1.2);
  near(holdFactor(hold({ type: 'pocket', fingers: 2, depth: 20 })).value, 1.7);
  near(holdFactor(hold({ type: 'mono', fingers: 1, depth: 20 })).value, 2.8);
  near(holdFactor(hold({ type: 'mono', fingers: null, depth: null })).value, 2.8);
  near(holdFactor(hold({ type: 'jug', depth: 30 })).value, 0.65);
  near(holdFactor(hold({ type: 'sloper', depth: null, angle: 35 })).value, 0.91);
  assert.deepEqual(holdFactor(hold({ type: 'sloper', depth: 55, angle: null })), {
    value: 0.7,
    flags: ['sloper-angle'],
  });
  assert.deepEqual(holdFactor(hold({ depth: 4 })).flags, ['tiny-edge']);
  assert.deepEqual(holdFactor(hold({ depth: null })), { value: 1, flags: [] });
  assert.deepEqual(holdFactor(hold({ type: 'crimp-rail' })), { value: 1, flags: ['no-hold'] });
  assert.deepEqual(holdFactor(undefined), { value: 1, flags: ['no-hold'] });
});

test('the Fika trough is a jug, whatever its depth', () => {
  const board = getBoard('fika-vetelangd')!;
  near(holdFactor(getHold(board, 'trough')).value, 0.65);
});

test('a grip averages its holds, and falls back to 20 mm when it cannot be read', () => {
  const bm2000 = getBoard('beastmaker-2000')!;
  near(gripFactor(bm2000, ['edge-top-deep-l', 'edge-top-shallow-r']).value, 0.92);
  assert.deepEqual(gripFactor(bm2000, ['nope', 'edge-top-shallow-r']), {
    value: 1,
    flags: ['no-hold'],
  });
  assert.deepEqual(gripFactor(undefined, ['edge-top-deep-l']), { value: 1, flags: ['no-hold'] });
  assert.deepEqual(gripFactor(bm2000, []), { value: 1, flags: ['no-hold'] });
  assert.deepEqual(gripFactor(bm2000), { value: 1, flags: ['no-hold'] });
});

test('every hold on every board has a known type', () => {
  for (const id of ['beastmaker-1000', 'beastmaker-2000', 'tension-grindstone-mk2'] as const) {
    for (const h of getBoard(id)!.holds) {
      assert.ok(!holdFactor(h).flags.includes('no-hold'), `${id} ${h.id} is ${h.type}`);
    }
  }
});

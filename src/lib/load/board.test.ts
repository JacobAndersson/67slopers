import assert from 'node:assert/strict';
import { test } from 'node:test';

import { GRADES } from '../moonboard/grades';
import { boardSessionScore, entryPoints, ircra } from './board';

const g = (font: string) => GRADES.indexOf(font as (typeof GRADES)[number]);
const near = (actual: number, expected: number, digits = 1) =>
  assert.equal(Number(actual.toFixed(digits)), expected, `${actual} ≠ ${expected}`);

test('IRCRA by Font grade, all 17', () => {
  assert.deepEqual(
    GRADES.map((_, i) => ircra(i)),
    [14, 15, 16, 17, 18, 19, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29]
  );
  assert.equal(ircra(undefined), 18);
  assert.equal(ircra(-3), 14);
  assert.equal(ircra(99), 29);
});

test('points per sent try, from the doc', () => {
  const sent = (font: string) => entryPoints({ grade: g(font), tries: 1, sent: true });
  near(sent('5+'), 24.1);
  near(sent('6B+'), 30);
  near(sent('6C'), 31.7);
  near(sent('7A'), 33.5);
  near(sent('7B'), 37.3);
  near(sent('7C'), 41.6);
  near(sent('8A'), 46.4);
  near(sent('8B+'), 54.6);
});

test('flash, sent on try n, no send, open grade', () => {
  near(entryPoints({ grade: g('6B+'), tries: 1, sent: true }), 30);
  near(entryPoints({ grade: g('6B+'), tries: 4, sent: true }), 75);
  near(entryPoints({ grade: g('6B+'), tries: 3, sent: false }), 45);
  near(entryPoints({ grade: undefined, tries: 3, sent: true }), 60);
  near(entryPoints({ grade: g('6B+'), tries: 0, sent: false }), 0);
});

test('the two board examples', () => {
  // 20 tries at 6C, 8 of them sends (one entry per send, the rest failed goes on the same problems).
  const sixC = [
    ...Array.from({ length: 4 }, () => ({ grade: g('6C'), tries: 1, sent: true })),
    ...Array.from({ length: 4 }, () => ({ grade: g('6C'), tries: 4, sent: true })),
  ];
  assert.equal(
    sixC.reduce((n, e) => n + e.tries, 0),
    20
  );
  assert.equal(Math.round(boardSessionScore({ entries: sixC as never }).points), 444);

  const mixed = [
    { grade: g('6B+'), tries: 1, sent: true },
    { grade: g('7A'), tries: 4, sent: true },
    { grade: g('7A+'), tries: 5, sent: false },
    { grade: undefined, tries: 3, sent: true },
  ];
  const score = boardSessionScore({ entries: mixed as never });
  assert.equal(Math.round(score.points), 262);
  assert.deepEqual(score.flags, ['no-grade']);
});

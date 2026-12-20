import assert from 'node:assert/strict';
import { test } from 'node:test';

import { averages, dailyLoad, loadStatus, onBreak, timeline, wordFor, type Scored } from './series';

/** Local noon on day `n` counted from Monday 2 Nov 2026 (n = 1). */
const day = (n: number) => new Date(2026, 10, 1 + n, 12);
const at = (n: number) => day(n).toISOString();
const fixed = (n: number) => Number(n.toFixed(1));

/** Mon/Wed/Fri at `points`, for `days` days, optionally replacing some days' points. */
function mwf(days: number, points: number, override: Record<number, number> = {}): Scored[] {
  const out: Scored[] = [];
  for (let n = 1; n <= days; n++) {
    const weekday = (n - 1) % 7; // 0 = Monday
    if (n in override) out.push({ at: at(n), points: override[n] });
    else if (weekday === 0 || weekday === 2 || weekday === 4) out.push({ at: at(n), points });
  }
  return out;
}

test('the four-week table in docs/load-score.md', () => {
  const stats = averages(dailyLoad(mwf(28, 250, { 24: 600 }), [], day(28)));
  const row = (t: number) => stats[t - 1];
  assert.equal(stats.length, 28);
  assert.deepEqual([fixed(row(1).acute), fixed(row(1).chronic)], [250, 250]);
  assert.deepEqual([fixed(row(21).acute), fixed(row(21).chronic)], [91.6, 103.3]);
  assert.equal(Number(row(21).ratio.toFixed(2)), 0.89);
  assert.deepEqual([fixed(row(22).acute), fixed(row(22).chronic)], [113.7, 112.8]);
  assert.equal(Number(row(24).ratio.toFixed(2)), 1.23);
  assert.deepEqual([fixed(row(28).acute), fixed(row(28).chronic)], [118.4, 120.1]);

  const status = loadStatus(stats);
  assert.equal(status.shown, true);
  assert.equal(status.provisional, true);
  assert.equal(status.word, 'within');
  assert.deepEqual([Math.round(status.usual!.low), Math.round(status.usual!.high)], [673, 1093]);
});

test('steady training sits within the usual range', () => {
  for (const pattern of [
    [0, 3],
    [0, 2, 4],
  ]) {
    const items: Scored[] = [];
    for (let n = 1; n <= 140; n++)
      if (pattern.includes((n - 1) % 7)) items.push({ at: at(n), points: 250 });
    const stats = averages(dailyLoad(items, [], day(140)));
    for (const s of stats.slice(42)) {
      assert.ok(s.ratio > 0.83 && s.ratio < 1.16, `ratio ${s.ratio} on day ${s.t}`);
    }
    assert.equal(onBreak(stats), false);
  }
});

test('the gates: 21 days and 6 trained days, provisional until 42', () => {
  const at20 = loadStatus(averages(dailyLoad(mwf(20, 250), [], day(20))));
  assert.equal(at20.shown, false);
  const at21 = loadStatus(averages(dailyLoad(mwf(21, 250), [], day(21))));
  assert.equal(at21.shown, true);
  // Five trained days over 21 days is not enough.
  const five = mwf(21, 250).slice(0, 5);
  assert.equal(loadStatus(averages(dailyLoad(five, [], day(21)))).shown, false);
  assert.equal(loadStatus(averages(dailyLoad(mwf(41, 250), [], day(41)))).provisional, true);
  assert.equal(loadStatus(averages(dailyLoad(mwf(42, 250), [], day(42)))).provisional, false);
  assert.deepEqual(loadStatus([]), { shown: false, provisional: false, onBreak: false });
});

test('one doubled session stays within: the session note covers it', () => {
  const stats = averages(dailyLoad(mwf(84, 250, { 71: 500 }), [], day(84)));
  assert.ok(Math.max(...stats.slice(70).map((s) => s.ratio)) <= 1.3);
});

test('words by ratio', () => {
  assert.equal(wordFor(0.79), 'below');
  assert.equal(wordFor(0.8), 'within');
  assert.equal(wordFor(1.3), 'within');
  assert.equal(wordFor(1.31), 'above');
  assert.equal(wordFor(1.5), 'above');
  assert.equal(wordFor(1.51), 'well-above');
});

test('the break note shows through a return and not after it', () => {
  // Eight weeks of training, four weeks off, then back to it.
  const items = mwf(140, 250).filter((s) => {
    const n = Math.round((Date.parse(s.at) - day(0).getTime()) / 86_400_000);
    return n <= 56 || n > 84;
  });
  const stats = averages(dailyLoad(items, [], day(140)));
  const firstBack = stats.findIndex((s, i) => i > 56 && s.total > 0);
  assert.equal(onBreak(stats, firstBack - 1), false, 'not before a session ends the break');
  assert.equal(onBreak(stats, firstBack), true);
  assert.equal(onBreak(stats, firstBack + 27), true);
  assert.equal(onBreak(stats, stats.length - 1), false);
  // The return reads above the usual range for a while.
  const peak = Math.max(...stats.slice(firstBack, firstBack + 28).map((s) => s.ratio));
  assert.ok(peak > 1.5 && peak < 1.6, `peak ${peak}`);
});

test('days are calendar days across a daylight saving change', () => {
  // Europe and the US both change clocks in late March or early November; either way the series
  // keeps one entry per calendar day.
  const items = [
    { at: new Date(2026, 2, 20, 12).toISOString(), points: 10 },
    { at: new Date(2026, 3, 5, 12).toISOString(), points: 10 },
  ];
  const days = dailyLoad(items, [], new Date(2026, 3, 5, 18));
  assert.equal(days.length, 17);
  assert.equal(new Set(days.map((d) => d.key)).size, 17);
  assert.equal(days[16].total, 10);
});

test('hang and board points stay apart within a day; future and empty items are ignored', () => {
  const days = dailyLoad(
    [
      { at: at(1), points: 100 },
      { at: at(3), points: 0 },
      { at: at(9), points: 50 },
    ],
    [{ at: at(1), points: 40 }],
    day(5)
  );
  assert.equal(days.length, 5);
  assert.deepEqual([days[0].hang, days[0].board, days[0].total], [100, 40, 140]);
  assert.equal(days[2].total, 0);
  assert.deepEqual(dailyLoad([], [], day(5)), []);
});

test('the timeline: the last 28 days, the same averages as the words, bands once gated', () => {
  const stats = averages(dailyLoad(mwf(45, 250), [], day(45)));
  const line = timeline(stats);
  assert.equal(line.length, 28);
  assert.equal(line[27].date.getDate(), day(45).getDate());
  for (const [i, point] of line.entries()) {
    const s = stats[stats.length - 28 + i];
    assert.equal(point.load, 7 * s.acute);
    assert.equal(point.trained, s.total > 0);
    if (point.band) assert.equal(wordFor(point.load / (point.band.low / 0.8)), wordFor(s.ratio));
  }
  // Day 18 is the first point (45 − 27): before the gate at day 21, no band.
  assert.equal(line[0].band, undefined);
  assert.equal(line[3].band?.provisional, true);
  assert.equal(line[27].band?.provisional, false);
  // A short history gives a short line.
  assert.equal(timeline(averages(dailyLoad(mwf(5, 250), [], day(5)))).length, 5);
});

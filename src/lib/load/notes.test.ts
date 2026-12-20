import assert from 'node:assert/strict';
import { test } from 'node:test';

import { readFileSync } from 'node:fs';
import type { LogEntry } from '../moonboard/types';
import type { Session } from '../store/types';
import { loadHistory, loadOverview, noteFor } from './history';
import { priorPoints, sessionNote } from './notes';

test('needs three earlier sessions with points', () => {
  assert.equal(sessionNote(600, [250, 250]), null);
  assert.equal(sessionNote(600, [250, 250, 0]), null);
  assert.equal(sessionNote(600, [250, 250, 250]), 'twice');
  assert.equal(sessionNote(0, [250, 250, 250]), null);
});

test('the 1.1× and 2× edges', () => {
  const prior = [100, 250, 200];
  assert.equal(sessionNote(275, prior), null);
  assert.equal(sessionNote(276, prior), 'biggest');
  assert.equal(sessionNote(500, prior), 'biggest');
  assert.equal(sessionNote(501, prior), 'twice');
});

test('prior sessions are the ones that ended in the 30 days before', () => {
  const items = [
    { endedAt: '2026-11-01T09:00:00Z', points: 1 },
    { endedAt: '2026-11-20T09:00:00Z', points: 2 },
    { endedAt: '2026-12-01T09:30:00Z', points: 3 },
    { endedAt: '2026-12-01T11:00:00Z', points: 4 },
  ];
  assert.deepEqual(priorPoints(items, '2026-12-01T10:00:00Z'), [2, 3]);
});

const hangSession = (id: string, day: number, seconds: number): Session => ({
  id,
  workoutName: 'Hangs',
  snapshot: { steps: [{ kind: 'hang', seconds }] },
  startedAt: new Date(2026, 10, day, 10).toISOString(),
  completedAt: new Date(2026, 10, day, 10, 30).toISOString(),
  completedSets: 1,
  totalSets: 1,
  completed: true,
  hangs: [{ planned: seconds, actual: seconds }],
});

const entry = (id: string, day: number, tries: number): LogEntry => ({
  id,
  problemId: id,
  board: '2019-40',
  at: new Date(2026, 10, day, 18).toISOString(),
  tries,
  sent: false,
  name: id,
  grade: 4,
});

test('notes compare within a kind: one board session never sets off the hangboard note', () => {
  const sessions = [1, 3, 5, 8].map((d, i) => hangSession(`h${i}`, d, 60));
  const log = [entry('b', 9, 40)]; // 600 points of board
  const history = loadHistory(sessions, log);
  assert.equal(Math.round(history.board.get('b')!.points), 600);
  assert.equal(noteFor(history, 'board', 'b'), null);
  assert.equal(noteFor(history, 'hang', 'h3'), null);
  const bigger = [...sessions, hangSession('h4', 10, 130)];
  assert.equal(noteFor(loadHistory(bigger, log), 'hang', 'h4'), 'twice');
  assert.equal(noteFor(loadHistory(bigger, log), 'hang', 'missing'), null);
});

test('the history is remembered for the same arrays', () => {
  const sessions = [hangSession('a', 1, 10)];
  const log: LogEntry[] = [];
  assert.equal(loadHistory(sessions, log), loadHistory(sessions, log));
  assert.notEqual(loadHistory(sessions, log), loadHistory([...sessions], log));
});

test('the overview puts board points on the day of each entry', () => {
  const log = [entry('a', 2, 2), entry('b', 2, 2)];
  const overview = loadOverview(
    loadHistory([hangSession('h', 2, 100)], log),
    log,
    new Date(2026, 10, 4, 9)
  );
  assert.equal(overview.hasAny, true);
  assert.equal(overview.status.shown, false);
  // History runs from day 2 (160 points) to today, day 4.
  assert.equal(overview.timeline.length, 3);
  assert.equal(overview.timeline[0].trained, true);
  assert.equal(overview.timeline[0].load, 7 * 160);
  assert.equal(overview.recent, overview.timeline[2].load);
});

test('Home never imports the load score', () => {
  const home = readFileSync(new URL('../../app/(tabs)/index.tsx', import.meta.url), 'utf8');
  assert.ok(!/lib\/load\//.test(home));
  assert.ok(!/use-finger-load/.test(home));
});

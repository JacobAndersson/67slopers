import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  BACKUP_VERSION,
  backupFileName,
  parseBackup,
  serializeBackup,
  sessionsToCsv,
  type ClimbBackup,
  type HangBackup,
} from './backup';
import { DEFAULT_LIGHTS } from './moonboard/types';
import { DEFAULT_SETTINGS } from './store/types';

const sampleHang: HangBackup = {
  workouts: [
    {
      id: 'w1',
      name: 'Max hangs',
      description: '10 s on, 3 min off',
      board: 'beastmaker-1000',
      steps: [
        { kind: 'prep', seconds: 10 },
        {
          kind: 'repeat',
          times: 5,
          steps: [
            { kind: 'hang', seconds: 10, holds: ['mid_l', 'mid_r'] },
            { kind: 'rest', seconds: 180 },
          ],
        },
      ],
      isPreset: false,
      createdAt: '2026-11-01T08:00:00.000Z',
      updatedAt: '2026-11-01T08:00:00.000Z',
    },
  ],
  sessions: [
    {
      id: 's1',
      workoutId: 'w1',
      workoutName: 'Max hangs',
      snapshot: {
        board: 'beastmaker-1000',
        steps: [{ kind: 'hang', seconds: 10 }],
      },
      startedAt: '2026-11-05T09:00:00.000Z',
      completedAt: '2026-11-05T09:16:00.000Z',
      completedSets: 5,
      totalSets: 5,
      completed: true,
      hangs: [{ planned: 10, actual: 10 }],
      load: { value: 12.5, unit: 'kg' },
      bodyweight: { value: 72, unit: 'kg' },
      feel: 'strong',
      note: '20 mm edge, "felt great"\nnext time +15',
    },
  ],
  settings: { ...DEFAULT_SETTINGS, countdown: true, weightUnit: 'lb' },
  preferredBoard: 'beastmaker-1000',
  boardSetupDone: true,
};

const sampleClimb: ClimbBackup = {
  setup: { layout: '2019', angle: 40, holdSets: [1, 2, 3, 4, 5, 6] },
  others: [],
  lights: { ...DEFAULT_LIGHTS, browse: true },
  custom: [
    {
      id: 'c1',
      board: '2019-40',
      name: 'Local proj',
      grade: 4,
      start: ['A5'],
      hold: ['C10'],
      finish: ['D18'],
      feet: 'any',
      createdAt: '2026-11-02T10:00:00.000Z',
    },
  ],
  log: [
    {
      id: 'e1',
      board: '2019-40',
      problemId: 'c1',
      name: 'Local proj',
      sent: true,
      tries: 2,
      at: '2026-11-06T18:00:00.000Z',
    },
  ],
  circuits: [
    {
      id: 'cir1',
      board: '2019-40',
      name: 'Warmup',
      problemIds: ['c1'],
      createdAt: '2026-11-02T10:00:00.000Z',
    },
  ],
  saved: ['c1'],
  gradeScale: 'v',
};

test('backup round-trips both hangboard and MoonBoard state with exact load and settings', () => {
  const json = serializeBackup(
    sampleHang,
    sampleClimb,
    undefined,
    new Date('2026-12-07T10:00:00.000Z')
  );
  const result = parseBackup(json);
  assert.equal(result.ok, true);
  if (!result.ok) return;

  assert.equal(result.backup.version, BACKUP_VERSION);
  assert.deepEqual(result.summary, {
    exportedAt: '2026-12-07T10:00:00.000Z',
    workouts: 1,
    sessions: 1,
    climbEntries: 1,
    customProblems: 1,
    circuits: 1,
  });
  assert.deepEqual(result.backup.hang.sessions[0].load, { value: 12.5, unit: 'kg' });
  assert.deepEqual(result.backup.hang.sessions[0].bodyweight, { value: 72, unit: 'kg' });
  assert.equal(result.backup.hang.settings.countdown, true);
  assert.equal(result.backup.hang.settings.weightUnit, 'lb');
  assert.equal(result.backup.climb.gradeScale, 'v');
  assert.equal(result.backup.climb.setup?.layout, '2019');
  assert.deepEqual(result.backup.climb.saved, ['c1']);
});

test('parseBackup rejects invalid JSON, foreign files, and future versions', () => {
  assert.equal(parseBackup('{bad').ok, false);
  assert.equal(parseBackup(JSON.stringify({ app: 'other', version: 1 })).ok, false);
  const newer = parseBackup(
    JSON.stringify({ app: 'rivet', version: BACKUP_VERSION + 1, hang: {}, climb: {} })
  );
  assert.equal(newer.ok, false);
  if (!newer.ok) assert.match(newer.error, /newer version/i);
});

test('sessionsToCsv merges hang and board sessions and escapes quotes, commas, and newlines', () => {
  const csv = sessionsToCsv(sampleHang.sessions, sampleClimb.log, 'kg');
  const lines = csv.split('\n');
  assert.equal(lines[0], 'date,type,name,duration_min,result,load,bodyweight,feel,note');
  // Board session is newer (Nov 6) than hang session (Nov 5).
  assert.match(
    lines[1],
    /^2026-11-06T18:00:00\.000Z,board,Board session,\d+,"1 problems, 1 sends",,,,$/
  );
  assert.match(
    csv,
    /2026-11-05T09:00:00\.000Z,hang,Max hangs,16,5\/5 sets,\+12\.5 kg,72 kg,Strong,"20 mm edge, ""felt great""\nnext time \+15"/
  );
});

test('backupFileName uses local YYYY-MM-DD', () => {
  const d = new Date(2026, 11, 7);
  assert.equal(backupFileName('backup', d), 'rivet-backup-2026-12-07.json');
  assert.equal(backupFileName('sessions', d), 'rivet-sessions-2026-12-07.csv');
});

test('the strength log round-trips, and older backups leave it alone', () => {
  const strength = {
    exercises: [],
    sets: [
      {
        id: 'x1',
        exerciseId: 'e1',
        at: '2026-12-20T10:00:00.000Z',
        hand: 'left' as const,
        loadKg: 42.5,
        amount: 7,
      },
    ],
    days: [{ day: '2026-12-20', fingerPain: 1 }],
    goal: 'One-arm hang',
  };
  const withLog = parseBackup(serializeBackup(sampleHang, sampleClimb, strength));
  assert.ok(withLog.ok);
  assert.deepEqual(withLog.backup.strength, strength);
  assert.equal(withLog.summary.strengthSets, 1);

  const without = parseBackup(serializeBackup(sampleHang, sampleClimb));
  assert.ok(without.ok);
  assert.equal(without.backup.strength, undefined);

  const damaged = JSON.parse(serializeBackup(sampleHang, sampleClimb, strength));
  damaged.strength.sets[0].loadKg = 'heavy';
  assert.equal(parseBackup(JSON.stringify(damaged)).ok, false);
});

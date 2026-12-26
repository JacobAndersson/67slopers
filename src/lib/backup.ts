import { formatLoad, formatWeight, normalizeLoad } from './load';
import { normalizeSetup } from './moonboard/boards';
import type { GradeScale } from './moonboard/grades';
import {
  DEFAULT_LIGHTS,
  type Circuit,
  type CustomProblem,
  type LightsSettings,
  type LogEntry,
  type MoonSetup,
} from './moonboard/types';
import type { ParkedBoard } from './store/climb';
import { migrateSessionRecord, migrateWorkoutRecord } from './store/migrate';
import { normalizeSettings } from './store/settings';
import {
  FEEL_LABELS,
  type Session,
  type Settings,
  type WeightUnit,
  type Workout,
} from './store/types';
import type { StrengthData } from './strength/export';
import { trainingLog } from './training-log';

export const BACKUP_APP = 'rivet';
export const BACKUP_VERSION = 1;

export type HangBackup = {
  workouts: Workout[];
  sessions: Session[];
  settings: Settings;
  preferredBoard?: Workout['board'];
  boardSetupDone: boolean;
};

export type ClimbBackup = {
  setup?: MoonSetup;
  others: ParkedBoard[];
  lights: LightsSettings;
  custom: CustomProblem[];
  log: LogEntry[];
  circuits: Circuit[];
  saved: string[];
  gradeScale: GradeScale;
};

export type RivetBackup = {
  app: typeof BACKUP_APP;
  version: number;
  exportedAt: string;
  hang: HangBackup;
  climb: ClimbBackup;
  /** Absent in backups made before the strength log. */
  strength?: StrengthData;
};

export type BackupSummary = {
  exportedAt: string;
  workouts: number;
  sessions: number;
  climbEntries: number;
  customProblems: number;
  circuits: number;
  /** Undefined when the file has no strength log, which then stays as it is. */
  strengthSets?: number;
};

export type ParseBackupResult =
  { ok: true; backup: RivetBackup; summary: BackupSummary } | { ok: false; error: string };

/** Builds a clean, versioned snapshot of the local stores. */
export function buildBackup(
  hang: HangBackup,
  climb: ClimbBackup,
  strength?: StrengthData,
  now = new Date()
): RivetBackup {
  return {
    app: BACKUP_APP,
    version: BACKUP_VERSION,
    exportedAt: now.toISOString(),
    hang: {
      workouts: hang.workouts,
      sessions: hang.sessions,
      settings: normalizeSettings(hang.settings),
      ...(hang.preferredBoard ? { preferredBoard: hang.preferredBoard } : {}),
      boardSetupDone: hang.boardSetupDone,
    },
    climb: {
      ...(climb.setup ? { setup: normalizeSetup(climb.setup) } : {}),
      others: climb.others.map((o) => ({ ...o, setup: normalizeSetup(o.setup) })),
      lights: { ...DEFAULT_LIGHTS, ...climb.lights },
      custom: climb.custom,
      log: climb.log,
      circuits: climb.circuits,
      saved: climb.saved,
      gradeScale: climb.gradeScale === 'v' ? 'v' : 'font',
    },
    ...(strength ? { strength } : {}),
  };
}

export function serializeBackup(
  hang: HangBackup,
  climb: ClimbBackup,
  strength?: StrengthData,
  now = new Date()
): string {
  return JSON.stringify(buildBackup(hang, climb, strength, now), null, 2);
}

/** Formats a dated filename, e.g. `rivet-backup-2026-12-07.json`. */
export function backupFileName(kind: 'backup' | 'sessions', now = new Date()): string {
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return kind === 'backup'
    ? `rivet-backup-${yyyy}-${mm}-${dd}.json`
    : `rivet-sessions-${yyyy}-${mm}-${dd}.csv`;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((x) => typeof x === 'string');
}

function sanitizeWorkouts(raw: unknown): Workout[] | null {
  if (!Array.isArray(raw)) return null;
  const out: Workout[] = [];
  for (const item of raw) {
    if (!isObject(item) || typeof item.id !== 'string' || typeof item.name !== 'string') {
      return null;
    }
    const migrated = migrateWorkoutRecord(item);
    if (!Array.isArray(migrated.steps)) return null;
    out.push({
      id: item.id,
      name: item.name,
      ...(typeof item.description === 'string' ? { description: item.description } : {}),
      ...(typeof migrated.board === 'string' ? { board: migrated.board as Workout['board'] } : {}),
      steps: migrated.steps as Workout['steps'],
      isPreset: item.isPreset === true,
      createdAt: typeof item.createdAt === 'string' ? item.createdAt : new Date().toISOString(),
      updatedAt: typeof item.updatedAt === 'string' ? item.updatedAt : new Date().toISOString(),
    });
  }
  return out;
}

function sanitizeSessions(raw: unknown): Session[] | null {
  if (!Array.isArray(raw)) return null;
  const out: Session[] = [];
  for (const item of raw) {
    if (
      !isObject(item) ||
      typeof item.id !== 'string' ||
      typeof item.workoutName !== 'string' ||
      typeof item.startedAt !== 'string' ||
      typeof item.completedAt !== 'string' ||
      typeof item.completedSets !== 'number' ||
      typeof item.totalSets !== 'number'
    ) {
      return null;
    }
    const migrated = migrateSessionRecord(item);
    const load = normalizeLoad(item.load);
    const bodyweight = normalizeLoad(item.bodyweight);
    const feel =
      item.feel === 'weak' || item.feel === 'normal' || item.feel === 'strong'
        ? item.feel
        : undefined;
    const hangs = Array.isArray(item.hangs)
      ? item.hangs.filter(
          (h): h is { planned: number; actual: number } =>
            isObject(h) && typeof h.planned === 'number' && typeof h.actual === 'number'
        )
      : undefined;
    out.push({
      id: item.id,
      ...(typeof item.workoutId === 'string' ? { workoutId: item.workoutId } : {}),
      workoutName: item.workoutName,
      snapshot: migrated.snapshot as Session['snapshot'],
      startedAt: item.startedAt,
      completedAt: item.completedAt,
      completedSets: item.completedSets,
      totalSets: item.totalSets,
      completed: item.completed === true,
      ...(hangs ? { hangs } : {}),
      ...(load ? { load } : {}),
      ...(bodyweight ? { bodyweight } : {}),
      ...(feel ? { feel } : {}),
      ...(typeof item.note === 'string' ? { note: item.note } : {}),
    });
  }
  return out;
}

function sanitizeSetup(raw: unknown): MoonSetup | undefined {
  if (!isObject(raw)) return undefined;
  if (typeof raw.layout !== 'string' || typeof raw.angle !== 'number') return undefined;
  const holdSets = Array.isArray(raw.holdSets)
    ? raw.holdSets.filter((n): n is number => typeof n === 'number')
    : [];
  return normalizeSetup({
    layout: raw.layout as MoonSetup['layout'],
    angle: raw.angle as MoonSetup['angle'],
    holdSets,
  });
}

/** The strength log of a backup: undefined when the file has none, null when it is damaged. */
function sanitizeStrength(raw: unknown): StrengthData | null | undefined {
  if (raw === undefined) return undefined;
  if (!isObject(raw)) return null;
  const { exercises, sets, days, goal } = raw;
  const every = (list: unknown, ok: (item: Record<string, unknown>) => boolean) =>
    Array.isArray(list) && list.every((item) => isObject(item) && ok(item));
  const valid =
    every(exercises, (e) => typeof e.id === 'string' && typeof e.name === 'string') &&
    every(
      sets,
      (s) =>
        typeof s.id === 'string' &&
        typeof s.exerciseId === 'string' &&
        typeof s.at === 'string' &&
        typeof s.loadKg === 'number' &&
        typeof s.amount === 'number'
    ) &&
    every(days, (d) => typeof d.day === 'string');
  if (!valid) return null;
  return {
    exercises,
    sets,
    days,
    goal: typeof goal === 'string' ? goal : '',
  } as StrengthData;
}

/** Validates and parses a JSON backup file before restoring it. */
export function parseBackup(raw: string): ParseBackupResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { ok: false, error: 'That file is not valid JSON.' };
  }
  if (!isObject(parsed) || parsed.app !== BACKUP_APP) {
    return { ok: false, error: 'This does not look like a Rivet backup file.' };
  }
  if (
    typeof parsed.version !== 'number' ||
    !Number.isInteger(parsed.version) ||
    parsed.version < 1
  ) {
    return { ok: false, error: 'This backup file is missing its version.' };
  }
  if (parsed.version > BACKUP_VERSION) {
    return {
      ok: false,
      error: 'This backup was made by a newer version of Rivet. Update the app first.',
    };
  }
  if (!isObject(parsed.hang) || !isObject(parsed.climb)) {
    return { ok: false, error: 'This backup file is incomplete.' };
  }

  const workouts = sanitizeWorkouts(parsed.hang.workouts);
  const sessions = sanitizeSessions(parsed.hang.sessions);
  if (!workouts || !sessions) {
    return { ok: false, error: 'Could not read workouts or sessions from this backup.' };
  }

  const strength = sanitizeStrength(parsed.strength);
  if (strength === null) {
    return { ok: false, error: 'Could not read the strength log from this backup.' };
  }

  const climbRaw = parsed.climb;
  const setup = sanitizeSetup(climbRaw.setup);
  const others: ParkedBoard[] = Array.isArray(climbRaw.others)
    ? climbRaw.others
        .map((entry) => {
          if (!isObject(entry)) return null;
          const s = sanitizeSetup(entry.setup);
          if (!s) return null;
          const lights = isObject(entry.lights) ? entry.lights : {};
          return {
            setup: s,
            lights: {
              ...DEFAULT_LIGHTS,
              ...lights,
            },
          } as ParkedBoard;
        })
        .filter((x): x is ParkedBoard => x !== null)
    : [];
  const custom = Array.isArray(climbRaw.custom) ? (climbRaw.custom as CustomProblem[]) : [];
  const log = Array.isArray(climbRaw.log) ? (climbRaw.log as LogEntry[]) : [];
  const circuits = Array.isArray(climbRaw.circuits) ? (climbRaw.circuits as Circuit[]) : [];
  const saved = isStringArray(climbRaw.saved) ? climbRaw.saved : [];
  const lights: LightsSettings = {
    ...DEFAULT_LIGHTS,
    ...(isObject(climbRaw.lights) ? (climbRaw.lights as Partial<LightsSettings>) : {}),
  };

  const exportedAt =
    typeof parsed.exportedAt === 'string' ? parsed.exportedAt : new Date().toISOString();

  const backup: RivetBackup = {
    app: BACKUP_APP,
    version: BACKUP_VERSION,
    exportedAt,
    hang: {
      workouts,
      sessions,
      settings: normalizeSettings(parsed.hang.settings),
      ...(typeof parsed.hang.preferredBoard === 'string'
        ? { preferredBoard: parsed.hang.preferredBoard as Workout['board'] }
        : {}),
      boardSetupDone: parsed.hang.boardSetupDone === true,
    },
    climb: {
      ...(setup ? { setup } : {}),
      others,
      lights,
      custom,
      log,
      circuits,
      saved,
      gradeScale: climbRaw.gradeScale === 'v' ? 'v' : 'font',
    },
    ...(strength ? { strength } : {}),
  };

  return {
    ok: true,
    backup,
    summary: {
      exportedAt,
      workouts: workouts.length,
      sessions: sessions.length,
      climbEntries: log.length,
      customProblems: custom.length,
      circuits: circuits.length,
      ...(strength ? { strengthSets: strength.sets.length } : {}),
    },
  };
}

/** RFC-4180 CSV field escaping. */
function csvCell(value: string | number | undefined): string {
  const s = value === undefined ? '' : String(value);
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** Exports hangboard and board sessions together as a clean CSV spreadsheet. */
export function sessionsToCsv(sessions: Session[], climbLog: LogEntry[], unit: WeightUnit): string {
  const header = [
    'date',
    'type',
    'name',
    'duration_min',
    'result',
    'load',
    'bodyweight',
    'feel',
    'note',
  ].join(',');

  const items = trainingLog(sessions, climbLog);
  const rows = items.map((item) => {
    if (item.kind === 'hang') {
      const s = item.session;
      return [
        s.startedAt,
        'hang',
        s.workoutName,
        item.minutes,
        `${s.completedSets}/${s.totalSets} sets${s.completed ? '' : ' (ended early)'}`,
        s.load ? formatLoad(s.load, unit) : '',
        s.bodyweight ? formatWeight(s.bodyweight, unit) : '',
        s.feel ? FEEL_LABELS[s.feel] : '',
        s.note ?? '',
      ]
        .map(csvCell)
        .join(',');
    }
    const b = item.session;
    const problems = new Set(b.entries.map((e) => e.problemId)).size;
    return [
      b.startedAt,
      'board',
      'Board session',
      item.minutes,
      `${problems} problems, ${b.sends} sends`,
      '',
      '',
      '',
      '',
    ]
      .map(csvCell)
      .join(',');
  });

  return [header, ...rows].join('\n');
}

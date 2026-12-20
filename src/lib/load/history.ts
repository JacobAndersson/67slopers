import { boardSessions } from '../moonboard/logbook';
import type { LogEntry } from '../moonboard/types';
import type { Session } from '../store/types';
import { boardSessionScore, entryPoints } from './board';
import { bodyweights, hangSessionScore, type SessionScore } from './hang';
import { priorPoints, sessionNote, type SessionNote } from './notes';
import {
  averages,
  dailyLoad,
  loadStatus,
  timeline,
  type DayStats,
  type LoadStatus,
  type TimelinePoint,
} from './series';

export type LoadKind = 'hang' | 'board';

export type ScoredSession = SessionScore & {
  kind: LoadKind;
  id: string;
  startedAt: string;
  endedAt: string;
};

export type LoadHistory = {
  /** By session id: timer sessions and board sessions (ids are a session's first entry). */
  hang: Map<string, ScoredSession>;
  board: Map<string, ScoredSession>;
};

// Sessions are immutable in the store (an edit makes a new object), so a score can be kept per
// session object and bodyweight; editing one session rescores only that one.
const scored = new WeakMap<Session, { bodyweight: number | undefined; score: ScoredSession }>();

function scoreSession(s: Session, bodyweight: number | undefined): ScoredSession {
  const hit = scored.get(s);
  if (hit && hit.bodyweight === bodyweight) return hit.score;
  const score: ScoredSession = {
    kind: 'hang',
    id: s.id,
    startedAt: s.startedAt,
    endedAt: s.completedAt,
    ...hangSessionScore(s, bodyweight),
  };
  scored.set(s, { bodyweight, score });
  return score;
}

/** Every session scored, timer and board. */
export function scoreHistory(
  sessions: Session[],
  log: LogEntry[],
  fallbackKg?: number
): LoadHistory {
  const weights = bodyweights(sessions, fallbackKg);
  const hang = new Map<string, ScoredSession>();
  for (const s of sessions) hang.set(s.id, scoreSession(s, weights.get(s.id)));
  const board = new Map<string, ScoredSession>();
  for (const b of boardSessions(log)) {
    board.set(b.id, {
      kind: 'board',
      id: b.id,
      startedAt: b.startedAt,
      endedAt: b.endedAt,
      ...boardSessionScore(b),
    });
  }
  return { hang, board };
}

// The stores hand out the same arrays until something changes, so one slot is enough for the Log
// tab and a session screen to share the work.
let cached:
  | { sessions: Session[]; log: LogEntry[]; fallbackKg: number | undefined; history: LoadHistory }
  | undefined;

/** `scoreHistory`, remembered for the last pair of arrays (and fallback bodyweight) it saw. */
export function loadHistory(
  sessions: Session[],
  log: LogEntry[],
  fallbackKg?: number
): LoadHistory {
  if (
    cached &&
    cached.sessions === sessions &&
    cached.log === log &&
    cached.fallbackKg === fallbackKg
  ) {
    return cached.history;
  }
  const history = scoreHistory(sessions, log, fallbackKg);
  cached = { sessions, log, fallbackKg, history };
  return history;
}

/** The note for one session, against the sessions of its own kind before it. */
export function noteFor(history: LoadHistory, kind: LoadKind, id: string): SessionNote | null {
  const all = history[kind];
  const session = all.get(id);
  if (!session) return null;
  return sessionNote(session.points, priorPoints([...all.values()], session.startedAt));
}

export type LoadOverview = {
  status: LoadStatus;
  /** The last four weeks, day by day. */
  timeline: TimelinePoint[];
  /** Recent load per week today: the last point of the line. */
  recent: number;
  hasAny: boolean;
};

/** The Log tab's card: today's status and the last `days` days as a line. */
export function loadOverview(
  history: LoadHistory,
  log: LogEntry[],
  today: Date,
  days = 28
): LoadOverview {
  const hang = [...history.hang.values()].map((s) => ({ at: s.endedAt, points: s.points }));
  // Board points go on the day of each entry, so a session past midnight splits honestly.
  const board = log.map((e) => ({ at: e.at, points: entryPoints(e) }));
  const stats: DayStats[] = averages(dailyLoad(hang, board, today));
  const line = timeline(stats, days);
  return {
    status: loadStatus(stats),
    timeline: line,
    recent: line.length ? line[line.length - 1].load : 0,
    hasAny: stats.length > 0,
  };
}

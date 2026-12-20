import type { BoardSession } from '../moonboard/logbook';
import type { LogEntry } from '../moonboard/types';
import { BOARD_BASE, FAILED_TRY, GRADE_STEP, IRCRA_BY_GRADE, IRCRA_REF } from './constants';
import type { SessionScore } from './hang';
import type { LoadFlag } from './holds';

/** The IRCRA number of a Font grade index; an open grade counts as 6B+ (18). */
export function ircra(grade: number | undefined): number {
  if (grade === undefined || !Number.isFinite(grade)) return IRCRA_REF;
  const i = Math.min(IRCRA_BY_GRADE.length - 1, Math.max(0, Math.round(grade)));
  return IRCRA_BY_GRADE[i];
}

/** Points for one logbook entry: every try by its grade, a try that did not go at half. */
export function entryPoints(entry: Pick<LogEntry, 'grade' | 'tries' | 'sent'>): number {
  const perTry = BOARD_BASE * GRADE_STEP ** (ircra(entry.grade) - IRCRA_REF);
  const tries = Math.max(0, entry.tries);
  if (entry.sent) return perTry * (1 + FAILED_TRY * (Math.max(1, tries) - 1));
  return perTry * FAILED_TRY * tries;
}

export function boardSessionScore(session: Pick<BoardSession, 'entries'>): SessionScore {
  const flags: LoadFlag[] = session.entries.some((e) => e.grade === undefined) ? ['no-grade'] : [];
  return { points: session.entries.reduce((n, e) => n + entryPoints(e), 0), flags };
}

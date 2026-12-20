import { useMemo } from 'react';

import { dayKey } from '@/lib/dates';
import { loadHistory, loadOverview, noteFor, type LoadKind } from '@/lib/load/history';
import { useClimb } from '@/lib/store/climb';
import { useStore } from '@/lib/store/store';

/** The Log tab's finger load: today's status and twelve weeks, derived (nothing is stored). */
export function useFingerLoad(now: Date) {
  const sessions = useStore((s) => s.sessions);
  const log = useClimb((s) => s.log);
  const day = dayKey(now);
  return useMemo(
    () => loadOverview(loadHistory(sessions, log), log, now),
    // `now` only matters by its calendar day.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [sessions, log, day]
  );
}

/** One session's points, flags and note; undefined while the session is not found. */
export function useSessionLoad(kind: LoadKind, id: string) {
  const sessions = useStore((s) => s.sessions);
  const log = useClimb((s) => s.log);
  return useMemo(() => {
    const history = loadHistory(sessions, log);
    const score = history[kind].get(id);
    return score ? { ...score, note: noteFor(history, kind, id) } : undefined;
  }, [sessions, log, kind, id]);
}

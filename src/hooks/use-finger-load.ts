import { useMemo } from 'react';

import { dayKey } from '@/lib/dates';
import { toKg } from '@/lib/load/hang';
import { loadHistory, loadOverview, noteFor, type LoadKind } from '@/lib/load/history';
import { useClimb } from '@/lib/store/climb';
import { useStore } from '@/lib/store/store';

/** The bodyweight in Settings, in kg: only for sessions that no logged bodyweight reaches. */
const useFallbackKg = () =>
  useStore((s) => (s.settings.bodyweight ? toKg(s.settings.bodyweight) : undefined));

/** The Log tab's finger load: today's status and twelve weeks, derived (nothing is stored). */
export function useFingerLoad(now: Date) {
  const sessions = useStore((s) => s.sessions);
  const log = useClimb((s) => s.log);
  const fallbackKg = useFallbackKg();
  const day = dayKey(now);
  return useMemo(
    () => loadOverview(loadHistory(sessions, log, fallbackKg), log, now),
    // `now` only matters by its calendar day.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [sessions, log, fallbackKg, day]
  );
}

/** One session's points, flags and note; undefined while the session is not found. */
export function useSessionLoad(kind: LoadKind, id: string) {
  const sessions = useStore((s) => s.sessions);
  const log = useClimb((s) => s.log);
  const fallbackKg = useFallbackKg();
  return useMemo(() => {
    const history = loadHistory(sessions, log, fallbackKg);
    const score = history[kind].get(id);
    return score ? { ...score, note: noteFor(history, kind, id) } : undefined;
  }, [sessions, log, fallbackKg, kind, id]);
}

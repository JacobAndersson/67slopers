import { DAY_MS } from '../dates';
import { NOTE } from './constants';

export type SessionNote = 'biggest' | 'twice';

/** Says when a session is bigger than every one of its kind in the last month. */
export function sessionNote(points: number, prior: number[]): SessionNote | null {
  const counted = prior.filter((p) => p > 0);
  if (!(points > 0) || counted.length < NOTE.minPrior) return null;
  const most = Math.max(...counted);
  if (points > NOTE.twice * most) return 'twice';
  if (points > NOTE.biggest * most) return 'biggest';
  return null;
}

/** Points of the sessions that ended in the `NOTE.days` before `startedAt`. */
export function priorPoints(
  items: { endedAt: string; points: number }[],
  startedAt: string
): number[] {
  const start = Date.parse(startedAt);
  const from = start - NOTE.days * DAY_MS;
  const out: number[] = [];
  for (const item of items) {
    const end = Date.parse(item.endedAt);
    if (end < start && end >= from) out.push(item.points);
  }
  return out;
}

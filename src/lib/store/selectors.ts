import { dayKey, isSameDay, startOfWeek } from '../dates';
import type { Session, Workout } from './types';

const compareIsoDesc = (a: string, b: string) => (a < b ? 1 : a > b ? -1 : 0);

export function latestSession(sessions: Session[]): Session | undefined {
  return [...sessions].sort((a, b) => compareIsoDesc(a.completedAt, b.completedAt))[0];
}

export function sessionsOnDay(sessions: Session[], day: Date): Session[] {
  return sessions
    .filter((s) => isSameDay(new Date(s.completedAt), day))
    .sort((a, b) => compareIsoDesc(a.completedAt, b.completedAt));
}

export function lastSessionForWorkout(sessions: Session[], workoutId: string): Session | undefined {
  return latestSession(sessions.filter((s) => s.workoutId === workoutId));
}

/** Sessions grouped by local calendar day, keyed with `dayKey`. */
export function sessionsByDay(sessions: Session[]): Map<string, Session[]> {
  const byDay = new Map<string, Session[]>();
  for (const session of sessions) {
    const key = dayKey(new Date(session.completedAt));
    byDay.set(key, [...(byDay.get(key) ?? []), session]);
  }
  return byDay;
}

/**
 * Consecutive weeks with at least one session, counting back from this week. A week that
 * is still in progress does not break the streak: if it has no session yet, counting starts
 * from last week.
 */
export function weekStreak(sessions: Session[], now = new Date()): number {
  return streakOfWeeks(
    sessions.map((s) => s.completedAt),
    now
  );
}

/** The same count for any list of ISO timestamps: timer sessions, board sessions, or both. */
export function streakOfWeeks(dates: string[], now = new Date()): number {
  const weeks = new Set(dates.map((date) => dayKey(startOfWeek(new Date(date)))));
  const monday = startOfWeek(now);
  if (!weeks.has(dayKey(monday))) monday.setDate(monday.getDate() - 7);
  let streak = 0;
  while (weeks.has(dayKey(monday))) {
    streak++;
    monday.setDate(monday.getDate() - 7);
  }
  return streak;
}

/**
 * Workouts ordered by when they were last used, most recent first. A workout that has never
 * been run ranks by its creation time, so a freshly made one sits at the top until something
 * newer is run. Edits do not move a workout.
 */
export function sortWorkoutsByLastUsed(workouts: Workout[], sessions: Session[]): Workout[] {
  const lastUsed = new Map<string, string>();
  for (const s of sessions) {
    if (!s.workoutId) continue;
    const prev = lastUsed.get(s.workoutId);
    if (!prev || s.completedAt > prev) lastUsed.set(s.workoutId, s.completedAt);
  }
  const rank = (w: Workout) => {
    const used = lastUsed.get(w.id);
    return used && used > w.createdAt ? used : w.createdAt;
  };
  return [...workouts].sort((a, b) => compareIsoDesc(rank(a), rank(b)));
}

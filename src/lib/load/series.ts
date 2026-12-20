import { dayKey, startOfDay } from '../dates';
import { BAND, BREAK, GATES, TAU_ACUTE, TAU_CHRONIC, WELL_ABOVE } from './constants';

/** One calendar day's points, from the first trained day to today. */
export type DayLoad = { date: Date; key: string; hang: number; board: number; total: number };

/** A day with the averages as of its end (bias-corrected, per day) and their ratio. */
export type DayStats = DayLoad & {
  /** 1 on the first trained day. */
  t: number;
  acute: number;
  chronic: number;
  ratio: number;
  /** Days with points so far, this one included. */
  trained: number;
};

export type LoadWord = 'below' | 'within' | 'above' | 'well-above';

export type LoadStatus = {
  /** The range and the words show once there is enough history. */
  shown: boolean;
  provisional: boolean;
  word?: LoadWord;
  /** The usual range per week. */
  usual?: { low: number; high: number };
  onBreak: boolean;
};

export type TimelinePoint = {
  date: Date;
  /** Recent load per week: 7 × the acute average at the end of the day. */
  load: number;
  /** Whether the day had any training. */
  trained: boolean;
  /** The usual range per week at the end of the day, once it shows. */
  band?: { low: number; high: number; provisional: boolean };
};

export type Scored = { at: string; points: number };

/** Calendar days from the first day with points to `today`, each with its hang and board points. */
export function dailyLoad(hang: Scored[], board: Scored[], today: Date): DayLoad[] {
  const sums = new Map<string, { hang: number; board: number }>();
  let first: Date | undefined;
  const end = startOfDay(today);
  const add = (items: Scored[], kind: 'hang' | 'board') => {
    for (const item of items) {
      if (!(item.points > 0)) continue;
      const day = startOfDay(new Date(item.at));
      if (day > end) continue;
      const key = dayKey(day);
      const sum = sums.get(key) ?? { hang: 0, board: 0 };
      sum[kind] += item.points;
      sums.set(key, sum);
      if (!first || day < first) first = day;
    }
  };
  add(hang, 'hang');
  add(board, 'board');
  if (!first) return [];
  const days: DayLoad[] = [];
  // Step by calendar day, never by milliseconds, so a daylight saving change neither drops nor
  // doubles a day.
  for (const d = new Date(first); d <= end; d.setDate(d.getDate() + 1)) {
    const key = dayKey(d);
    const sum = sums.get(key);
    const h = sum?.hang ?? 0;
    const b = sum?.board ?? 0;
    days.push({ date: new Date(d), key, hang: h, board: b, total: h + b });
  }
  return days;
}

const ALPHA_ACUTE = 1 - Math.exp(-1 / TAU_ACUTE);
const ALPHA_CHRONIC = 1 - Math.exp(-1 / TAU_CHRONIC);

/** Exponentially weighted averages over the days, divided by 1 − (1−α)^t so they start unbiased. */
export function averages(days: DayLoad[]): DayStats[] {
  let a = 0;
  let c = 0;
  let trained = 0;
  return days.map((day, i) => {
    const t = i + 1;
    a += ALPHA_ACUTE * (day.total - a);
    c += ALPHA_CHRONIC * (day.total - c);
    if (day.total > 0) trained++;
    const acute = a / (1 - (1 - ALPHA_ACUTE) ** t);
    const chronic = c / (1 - (1 - ALPHA_CHRONIC) ** t);
    return { ...day, t, acute, chronic, ratio: chronic > 0 ? acute / chronic : 0, trained };
  });
}

export function wordFor(ratio: number): LoadWord {
  if (ratio < BAND.low) return 'below';
  if (ratio <= BAND.high) return 'within';
  if (ratio <= WELL_ABOVE) return 'above';
  return 'well-above';
}

const gated = (day: DayStats) => day.t >= GATES.days && day.trained >= GATES.trainedDays;

const usualOf = (day: DayStats) => ({
  low: BAND.low * 7 * day.chronic,
  high: BAND.high * 7 * day.chronic,
});

/**
 * Whether the last `BREAK.window` days up to `index` hold a run of at least `BREAK.gap` days
 * without training that a session has since ended.
 */
export function onBreak(days: DayLoad[], index = days.length - 1): boolean {
  let run = 0;
  for (let j = Math.max(0, index - BREAK.window + 1); j <= index; j++) {
    if (days[j].total > 0) {
      if (run >= BREAK.gap) return true;
      run = 0;
    } else {
      run++;
    }
  }
  return false;
}

/** Where the climber stands today: the last day of `stats`. */
export function loadStatus(stats: DayStats[]): LoadStatus {
  const today = stats[stats.length - 1];
  if (!today) return { shown: false, provisional: false, onBreak: false };
  if (!gated(today)) return { shown: false, provisional: false, onBreak: false };
  return {
    shown: true,
    provisional: today.t < GATES.final,
    word: wordFor(today.ratio),
    usual: usualOf(today),
    onBreak: onBreak(stats),
  };
}

/**
 * The last `count` days up to today, oldest first: recent load per week (7 × the acute average) and
 * the usual range per week once it shows. Same averages as the words, so a point above the band
 * is exactly "above your usual".
 */
export function timeline(stats: DayStats[], count = 28): TimelinePoint[] {
  return stats.slice(-count).map((day) => ({
    date: day.date,
    load: 7 * day.acute,
    trained: day.total > 0,
    band: gated(day) ? { ...usualOf(day), provisional: day.t < GATES.final } : undefined,
  }));
}

/**
 * The words the Rivet screens use for training data, in one place so every screen says the same
 * thing the same way (brand rule 09, quiet copy): plain words, ` · ` between facts.
 */
import { DAY_MS, formatClock, formatShortDate, startOfDay, startOfWeek } from './dates';
import type { LoadFlag } from './load/holds';
import type { SessionNote } from './load/notes';
import type { LoadWord } from './load/series';
import type { Workout } from './store/types';
import { countSets } from './timer/intervals';
import type { LogItem } from './training-log';
import { estimateDuration } from './workout-summary';

/** The separator between facts on one line. */
export const DOT = '  ·  ';
/** The same in a caps label, whose tracking already opens it up. */
export const LABEL_DOT = ' · ';

export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

const NUMBER_WORDS = [
  'no',
  'one',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
  'nine',
  'ten',
];

/** Small counts in words, as the copy says them: "six", "Two" (with `capital`); 11 and up in digits. */
export function countWord(n: number, capital = false): string {
  const word = NUMBER_WORDS[n] ?? String(n);
  return capital ? word.charAt(0).toUpperCase() + word.slice(1) : word;
}

const SHORT_WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const LONG_WEEKDAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

/** "Today", "Yesterday", the weekday within the week ("Mon"), then "12 Nov". */
export function shortDay(iso: string, now = new Date()): string {
  const days = Math.round(
    (startOfDay(now).getTime() - startOfDay(new Date(iso)).getTime()) / DAY_MS
  );
  if (days <= 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return SHORT_WEEKDAYS[new Date(iso).getDay()];
  return formatShortDate(iso);
}

/** "Mon" / "Tue, 10 Nov": the heading of a day in a list of sessions. */
export function dayHeading(iso: string, now = new Date()): string {
  const days = Math.round(
    (startOfDay(now).getTime() - startOfDay(new Date(iso)).getTime()) / DAY_MS
  );
  if (days <= 0) return 'Today';
  if (days === 1) return 'Yesterday';
  const date = new Date(iso);
  if (days < 7) return LONG_WEEKDAYS[date.getDay()];
  return `${SHORT_WEEKDAYS[date.getDay()]}, ${formatShortDate(date)}`;
}

/**
 * The second line of a session row: "Yesterday · 6/6 sets", "Mon · 9 problems, 2 sends". In a
 * list grouped by day, `when` is the time of day instead.
 */
export function sessionLine(item: LogItem, now = new Date(), when?: string): string {
  const day = when ?? shortDay(item.at, now);
  if (item.kind === 'climb') {
    const problems = new Set(item.session.entries.map((e) => e.problemId)).size;
    return [day, `${plural(problems, 'problem')}, ${plural(item.session.sends, 'send')}`].join(DOT);
  }
  const s = item.session;
  return [
    day,
    `${s.completedSets}/${s.totalSets} sets`,
    ...(s.completed ? [] : ['ended early']),
  ].join(DOT);
}

/** A session's title: the workout's name, or "Board session". */
export function sessionTitle(item: LogItem): string {
  return item.kind === 'climb' ? 'Board session' : item.session.workoutName;
}

export type WeekDayBar = {
  label: string;
  name: string;
  minutes: number;
  kind: 'hang' | 'board' | null;
  today: boolean;
};

const LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

/** This week, Monday first: minutes trained each day, and whether the board or hangs led. */
export function weekBars(items: LogItem[], now = new Date()): WeekDayBar[] {
  const monday = startOfWeek(now).getTime();
  const today = (now.getDay() + 6) % 7;
  const days = LETTERS.map((label, i) => ({
    label,
    name: NAMES[i],
    minutes: 0,
    board: 0,
    hang: 0,
    today: i === today,
  }));
  for (const item of items) {
    const i = Math.round((startOfDay(new Date(item.at)).getTime() - monday) / DAY_MS);
    if (i < 0 || i > 6) continue;
    days[i].minutes += item.minutes;
    days[i][item.kind === 'climb' ? 'board' : 'hang'] += item.minutes;
  }
  return days.map(({ board, hang, ...day }) => ({
    ...day,
    kind: day.minutes ? (board > hang ? 'board' : 'hang') : null,
  }));
}

/** "2 sessions · 4-week streak" above the week. */
export function weekSummary(items: LogItem[], streak: number, now = new Date()): string {
  const mondayDate = startOfWeek(now);
  const monday = mondayDate.getTime();
  const nextMonday = new Date(mondayDate);
  nextMonday.setDate(nextMonday.getDate() + 7);
  const end = nextMonday.getTime();
  const count = items.filter((item) => {
    const t = Date.parse(item.at);
    return t >= monday && t < end;
  }).length;
  const parts = [plural(count, 'session')];
  if (streak > 0) parts.push(`${streak}-week streak`);
  return parts.join(DOT);
}

/**
 * The Home greeting set large on two lines: a full stop unless it already ends in punctuation,
 * the words split in half ("Good\nmorning.", "Morning,\nfresh skin.").
 */
export function greetingLines(text: string): string {
  const ended = /[.?!…]$/.test(text) ? text : `${text}.`;
  const words = ended.split(' ');
  if (words.length < 2) return ended;
  const half = Math.floor(words.length / 2);
  return `${words.slice(0, half).join(' ')}\n${words.slice(half).join(' ')}`;
}

/** A workout card's line: "6 sets · 20:52 · Medium edges", the tail (grip, last day) optional. */
export function workoutMeta(workout: Workout, tail?: string): string {
  return [plural(countSets(workout.steps), 'set'), formatClock(estimateDuration(workout)), tail]
    .filter(Boolean)
    .join(DOT);
}

/** Finger load (docs/load-score.md › Copy): quiet, descriptive, never a target or a warning. */
export const FINGER_LOAD = {
  name: 'Finger load',
  provisional: 'Provisional',
  beforeGate: "Your usual range shows once you've trained on six days over three weeks.",
  onBreak: 'Coming back from a break: your usual range is rebuilding.',
  action: "How it's counted",
  recent: 'Recent',
} as const;

export const LOAD_WORDS: Record<LoadWord, string> = {
  below: 'Below your usual',
  within: 'Within your usual',
  above: 'Above your usual',
  'well-above': 'Well above your usual',
};

export const LOAD_NOTES: Record<SessionNote, string> = {
  biggest: 'Your biggest session in a month',
  twice: 'More than twice your biggest session in a month',
};

export const LOAD_FLAGS: Record<LoadFlag, string> = {
  'no-bodyweight': 'Added weight not counted: set your bodyweight in Settings',
  'no-hold': 'No hold set: counted as a 20 mm edge',
  'tiny-edge': 'Edges under 6 mm are counted as 6 mm',
  'sloper-angle': 'Sloper angle not known',
  'no-grade': 'Grade not set: counted as 6B+',
};

/** "1,240": whole points, grouped. */
export const formatPoints = (points: number) => Math.round(points).toLocaleString('en-US');

/** "Usual 620–1,010". */
export const usualRange = (low: number, high: number) =>
  `Usual ${formatPoints(low)}–${formatPoints(high)}`;

/** The "How it's counted" sheet, paragraph by paragraph: a bold lead, then the rest. */
export const LOAD_EXPLAINER: readonly (readonly [string, string])[] = [
  [
    'Finger load',
    " counts how much weight your fingers held, for how long, on how small a hold. It isn't a strength score and it isn't an injury warning.",
  ],
  [
    'On the hangboard,',
    " one point is one second hanging at bodyweight on a 20\u00a0mm edge with both hands. Added weight, smaller edges and pockets count for more; assistance, big edges, slopers and jugs for less. Rests don't count. Long sessions of repeaters score more than short max hangs, because your fingers hold more in total. That says nothing about which builds more strength.",
  ],
  ['On the board,', " each try counts by its grade, and a try that doesn't go counts half."],
  [
    'The line',
    " is your recent load, the last week or so with the latest days counting most, as a weekly figure. The shaded band is your usual: what you've done over the last few weeks. Where the line sits is what the words say.",
  ],
  [
    'Step up gradually.',
    ' Tendons and pulleys strengthen more slowly than muscle, over months rather than weeks. Studies in other sports link big sudden jumps with more injuries, but nobody has found a safe number, and none of these studies were on fingers. Lighter weeks are normal and part of training.',
  ],
];

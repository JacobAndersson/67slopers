import { InfoIcon } from 'phosphor-react-native/src/icons/Info';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import Animated, { css, useReducedMotion } from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';

import { Card, PressableCard } from '@/components/card';
import { Sheet } from '@/components/sheet';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { useFingerLoad, useSessionLoad } from '@/hooks/use-finger-load';
import {
  DOT,
  FINGER_LOAD,
  LOAD_EXPLAINER,
  LOAD_FLAGS,
  LOAD_NOTES,
  LOAD_WORDS,
  formatPoints,
  usualRange,
} from '@/lib/copy';
import { formatShortDate } from '@/lib/dates';
import type { LoadKind } from '@/lib/load/history';
import type { TimelinePoint } from '@/lib/load/series';
import { CSS_EASE_OUT, REDUCED_FADE_MS } from '@/lib/motion';
import { useAppTheme } from '@/lib/use-theme';
import { cn } from '@/lib/utils';

/** "How it's counted": what the number is, and what it is not. */
export function FingerLoadExplainer({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Sheet open={open} onClose={onClose} title={FINGER_LOAD.action}>
      <View className="gap-4 pb-2">
        {LOAD_EXPLAINER.map(([lead, rest]) => (
          <Text key={lead} className="type-body">
            <Text className="type-body-b">{lead}</Text>
            {rest}
          </Text>
        ))}
      </View>
    </Sheet>
  );
}

/**
 * One session's finger load as a card: the points, the note when it is bigger than any of its kind
 * in a month, and what the number could not see. Tapping it explains the count.
 */
export function SessionFingerLoad({
  kind,
  id,
  className,
}: {
  kind: LoadKind;
  id: string;
  className?: string;
}) {
  const score = useSessionLoad(kind, id);
  const [open, setOpen] = useState(false);
  if (!score) return null;
  const points = formatPoints(score.points);
  const note = score.note ? LOAD_NOTES[score.note] : undefined;
  return (
    <>
      <PressableCard
        className={cn('px-5 py-4', className)}
        onPress={() => setOpen(true)}
        accessibilityLabel={`${FINGER_LOAD.name}: ${points}${note ? `. ${note}` : ''}`}
        accessibilityHint={FINGER_LOAD.action}>
        <View className="flex-row items-center justify-between gap-3">
          <View className="gap-0.5">
            <Text className="type-caption text-muted">{FINGER_LOAD.name}</Text>
            <Text selectable className="type-bignum text-[28px] leading-[30px]">
              {points}
            </Text>
          </View>
          <Icon as={InfoIcon} size={22} className="text-muted" />
        </View>
        {note ? <Text className="type-sub mt-2">{note}</Text> : null}
        {score.flags.length ? (
          <Text className="type-caption mt-2 text-muted">
            {score.flags.map((f) => LOAD_FLAGS[f]).join('\n')}
          </Text>
        ) : null}
      </PressableCard>
      <FingerLoadExplainer open={open} onClose={() => setOpen(false)} />
    </>
  );
}

/** The Log tab's card: how the last few days compare, and four weeks against the usual range. */
export function FingerLoadCard({
  now,
  delayMs = 0,
  className,
}: {
  now: Date;
  delayMs?: number;
  className?: string;
}) {
  const { status, timeline, recent, hasAny } = useFingerLoad(now);
  const [open, setOpen] = useState(false);
  if (!hasAny) return null;
  return (
    <Card className={cn('p-5', className)}>
      <View className="flex-row items-center justify-between gap-3">
        <Text className="type-body-b" role="heading">
          {FINGER_LOAD.name}
        </Text>
        <Pressable
          onPress={() => setOpen(true)}
          hitSlop={14}
          accessibilityRole="button"
          className="flex-row items-center gap-1">
          <Text className="type-sub text-muted">{FINGER_LOAD.action}</Text>
        </Pressable>
      </View>
      {status.shown && status.word ? (
        <View className="mt-1.5 flex-row flex-wrap items-baseline gap-x-2">
          <Text className="type-title">{LOAD_WORDS[status.word]}</Text>
          {status.provisional ? (
            <Text className="type-caption text-muted">{FINGER_LOAD.provisional}</Text>
          ) : null}
        </View>
      ) : (
        <Text className="type-sub mt-1.5 text-muted">{FINGER_LOAD.beforeGate}</Text>
      )}
      {status.onBreak ? (
        <Text className="type-sub mt-1 text-muted">{FINGER_LOAD.onBreak}</Text>
      ) : null}
      <LoadLine points={timeline} delayMs={delayMs} className="mt-5" />
      <Text className="type-caption mt-4 text-muted">
        {[
          `${FINGER_LOAD.recent} ${formatPoints(recent)}`,
          status.usual ? usualRange(status.usual.low, status.usual.high) : undefined,
        ]
          .filter(Boolean)
          .join(DOT)}
        {' a week'}
      </Text>
      <FingerLoadExplainer open={open} onClose={() => setOpen(false)} />
    </Card>
  );
}

const HEIGHT = 132;
/** Room around the plot so the dots and the line's caps are never clipped. */
const PAD = 7;
const RISE_MS = 360;

const RISE = css.keyframes({
  from: { opacity: 0, transform: [{ translateY: 8 }] },
  to: { opacity: 1, transform: [{ translateY: 0 }] },
});
const FADE = css.keyframes({ from: { opacity: 0 }, to: { opacity: 1 } });

type Run = { from: number; to: number; provisional: boolean };

/** Consecutive days that have a band and the same provisional state. */
function bandRuns(points: TimelinePoint[]): Run[] {
  const runs: Run[] = [];
  points.forEach((p, i) => {
    if (!p.band) return;
    const last = runs[runs.length - 1];
    if (last && last.to === i - 1 && last.provisional === p.band.provisional) last.to = i;
    else runs.push({ from: i, to: i, provisional: p.band.provisional });
  });
  return runs;
}

/**
 * Four weeks as a line: recent load per week, a dot a day, over the usual range as a shaded band
 * (Raised, lighter while provisional). The line and the band come from the same averages as the
 * words, so where the line sits is what the words say. No target line, nothing red or green.
 */
export function LoadLine({
  points,
  delayMs = 0,
  className,
}: {
  points: TimelinePoint[];
  delayMs?: number;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const { theme } = useAppTheme();
  const [width, setWidth] = useState(0);
  const n = points.length;
  // Fit the axis to the data, as a load chart does, rather than starting at 0.
  const values = points.flatMap((p) => (p.band ? [p.load, p.band.low, p.band.high] : [p.load]));
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const span = Math.max(hi - lo, hi * 0.2, 1);
  const bottom = Math.max(0, lo - span * 0.12);
  const top = bottom + span * 1.24;
  const x = (i: number) => (n > 1 ? PAD + (i * (width - 2 * PAD)) / (n - 1) : width / 2);
  const y = (v: number) => PAD + (HEIGHT - 2 * PAD) * (1 - (v - bottom) / (top - bottom));
  const line = points.map((p, i) => `${i ? 'L' : 'M'}${x(i)},${y(p.load)}`).join('');
  const bands = bandRuns(points).map((run) => {
    const upper: string[] = [];
    const lower: string[] = [];
    for (let i = run.from; i <= run.to; i++) {
      const b = points[i].band!;
      upper.push(`${x(i)},${y(b.high)}`);
      lower.unshift(`${x(i)},${y(b.low)}`);
    }
    // A lone day still gets a sliver of width.
    if (run.from === run.to) {
      const half = n > 1 ? (width - 2 * PAD) / (n - 1) / 2 : 6;
      const b = points[run.from].band!;
      const cx = x(run.from);
      return {
        run,
        d: `M${cx - half},${y(b.high)}L${cx + half},${y(b.high)}L${cx + half},${y(b.low)}L${cx - half},${y(b.low)}Z`,
      };
    }
    return { run, d: `M${upper.join('L')}L${lower.join('L')}Z` };
  });
  const last = points[n - 1];
  const first = points[0];
  const middle = points[Math.floor((n - 1) / 2)];
  return (
    <View
      className={className}
      accessible
      accessibilityLabel={`Recent load ${formatPoints(last?.load ?? 0)} a week${
        last?.band
          ? `, usual range ${formatPoints(last.band.low)} to ${formatPoints(last.band.high)}`
          : ''
      }`}>
      <Animated.View
        style={{
          height: HEIGHT,
          animationName: reduced ? FADE : RISE,
          animationDuration: reduced ? REDUCED_FADE_MS : RISE_MS,
          animationDelay: delayMs,
          animationTimingFunction: CSS_EASE_OUT,
          animationFillMode: 'backwards',
        }}
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
        {width > 0 && n > 0 ? (
          <Svg width={width} height={HEIGHT}>
            {bands.map(({ run, d }) => (
              <Path
                key={run.from}
                d={d}
                fill={theme.raised}
                fillOpacity={run.provisional ? 0.55 : 1}
              />
            ))}
            <Path
              d={line}
              stroke={theme.text}
              strokeWidth={2.5}
              strokeLinejoin="round"
              strokeLinecap="round"
              fill="none"
            />
            {points.map((p, i) =>
              i === n - 1 ? null : (
                <Circle
                  key={i}
                  cx={x(i)}
                  cy={y(p.load)}
                  r={p.trained ? 3.25 : 2}
                  fill={p.trained ? theme.text : theme.surface}
                  stroke={theme.text}
                  strokeWidth={p.trained ? 0 : 1.25}
                />
              )
            )}
            {last ? (
              <Circle
                cx={x(n - 1)}
                cy={y(last.load)}
                r={5.5}
                fill={theme.text}
                stroke={theme.surface}
                strokeWidth={2.5}
              />
            ) : null}
          </Svg>
        ) : null}
      </Animated.View>
      {n > 0 ? (
        <View className="mt-2 flex-row justify-between">
          <Text className="type-caption text-muted">{formatShortDate(first.date)}</Text>
          {n > 2 ? (
            <Text className="type-caption text-muted">{formatShortDate(middle.date)}</Text>
          ) : null}
          <Text className="type-caption text-text">Today</Text>
        </View>
      ) : null}
    </View>
  );
}

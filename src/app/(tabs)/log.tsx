import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AppState, View } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';

import { Card } from '@/components/card';
import { CountUp } from '@/components/count-up';
import { FingerLoadCard } from '@/components/finger-load';
import { Stat } from '@/components/data-bars';
import { HeatCalendar } from '@/components/heat-calendar';
import { LogRow } from '@/components/log-row';
import { Screen } from '@/components/screen';
import { SectionHeader } from '@/components/section-header';
import { Text } from '@/components/ui/text';
import { plural } from '@/lib/copy';
import { startOfWeek } from '@/lib/dates';
import { HEAT_WEEKS, formatMinutes } from '@/lib/moonboard/heat';
import { CASCADE_MS, fadeOut, liftIn } from '@/lib/motion';
import { useClimb } from '@/lib/store/climb';
import { useStore } from '@/lib/store/store';
import {
  itemsOnDay,
  totalsSince,
  trainingLog,
  trainingStreak,
  type LogItem,
} from '@/lib/training-log';

const RECENT = 4;

/**
 * Everything trained, timer and board together (design: page 07, log-log and its states): three
 * figures, eight weeks as a heat calendar, and under it the pinned day's sessions or the latest.
 * On its first visit the parts lift in in turn and the figures count up; the tab stays mounted, so
 * coming back shows it as it was. Pinning a day swaps the list under the calendar with a lift.
 */
export default function LogScreen() {
  const router = useRouter();
  const sessions = useStore((s) => s.sessions);
  const log = useClimb((s) => s.log);
  const [day, setDay] = useState<Date | null>(null);
  // Refresh "now" on focus and foreground resume so the calendar and streak stay current overnight.
  const [now, setNow] = useState(() => new Date());
  const refreshNow = useCallback(() => setNow(new Date()), []);
  useFocusEffect(refreshNow);
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') refreshNow();
    });
    return () => sub.remove();
  }, [refreshNow]);

  const items = useMemo(() => trainingLog(sessions, log), [sessions, log]);
  const spans = useMemo(
    () => items.map((item) => ({ at: item.at, minutes: item.minutes })),
    [items]
  );
  const totals = useMemo(() => {
    const since = startOfWeek(now);
    since.setDate(since.getDate() - (HEAT_WEEKS - 1) * 7);
    return totalsSince(items, since);
  }, [items, now]);
  const streak = useMemo(() => trainingStreak(items, now), [items, now]);
  const onDay = useMemo(() => (day ? itemsOnDay(items, day) : []), [items, day]);
  const open = (item: LogItem) =>
    router.push(item.kind === 'hang' ? `/session/${item.id}` : `/climb/session/${item.id}`);
  const empty = items.length === 0;

  const reduced = useReducedMotion();
  // The list under the calendar waits its turn on arrival, and answers a pin at once after.
  const [pinned, setPinned] = useState(false);
  const pin = (next: Date | null) => {
    setPinned(true);
    setDay(next);
  };
  const enter = (step: number) => liftIn(pinned ? 0 : step * CASCADE_MS, reduced);

  return (
    <Screen tab contentClassName="gap-0">
      <Text className="type-large" role="heading">
        Log
      </Text>
      <Animated.View entering={enter(0)} className="mt-[27px] flex-row">
        <Stat
          className="flex-1"
          label="Streak"
          value={empty ? '–' : <CountUp value={streak} format={(n) => plural(n, 'week')} />}
        />
        <Stat
          className="flex-1"
          label="Sessions"
          value={empty ? '–' : <CountUp value={totals.sessions} />}
        />
        <Stat
          className="flex-1"
          label="Time"
          value={empty ? '–' : <CountUp value={totals.minutes} format={formatMinutes} />}
        />
      </Animated.View>
      <Animated.View entering={enter(1)}>
        <Card className="mt-9 p-5">
          <HeatCalendar spans={spans} today={now} selected={day} onSelect={pin} disabled={empty} />
        </Card>
      </Animated.View>
      <Animated.View entering={enter(2)}>
        <FingerLoadCard now={now} delayMs={pinned ? 0 : 2 * CASCADE_MS} className="mt-3" />
      </Animated.View>

      {day ? (
        <Animated.View key="day" entering={enter(3)} exiting={fadeOut()}>
          <SectionHeader
            className="mt-8"
            title={day.toLocaleDateString(undefined, {
              weekday: 'short',
              day: 'numeric',
              month: 'short',
            })}
            actionLabel="Clear"
            onAction={() => pin(null)}
          />
          {onDay.length > 0 ? (
            <View className="mt-4 gap-2">
              {onDay.map((item) => (
                <LogRow
                  key={`${item.kind}${item.id}`}
                  item={item}
                  dateStyle="time"
                  onPress={() => open(item)}
                />
              ))}
              <Text className="type-caption mt-1 text-muted">
                {formatMinutes(onDay.reduce((n, item) => n + item.minutes, 0))} trained
              </Text>
            </View>
          ) : (
            <Text className="type-body mt-4 text-muted">A rest day. Rest is part of the plan.</Text>
          )}
        </Animated.View>
      ) : empty ? (
        <Animated.View key="empty" entering={enter(3)}>
          <Text className="type-body mt-8 text-muted">
            Nothing logged yet.{'\n'}Your sessions show up here.
          </Text>
        </Animated.View>
      ) : (
        <Animated.View key="recent" entering={enter(3)} exiting={fadeOut()}>
          <SectionHeader
            className="mt-8"
            title="Recent"
            actionLabel={items.length > RECENT ? 'View all' : undefined}
            onAction={() => router.push('/sessions')}
          />
          <View className="mt-4 gap-2">
            {items.slice(0, RECENT).map((item) => (
              <LogRow key={`${item.kind}${item.id}`} item={item} onPress={() => open(item)} />
            ))}
          </View>
        </Animated.View>
      )}
    </Screen>
  );
}

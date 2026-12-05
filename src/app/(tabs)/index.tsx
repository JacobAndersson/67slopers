import { useFocusEffect, useRouter } from 'expo-router';
import { PlusIcon } from 'phosphor-react-native/src/icons/Plus';
import { QrCodeIcon } from 'phosphor-react-native/src/icons/QrCode';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AppState, Platform, View } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';

import { ActiveRunCard, useActiveRun } from '@/components/active-run-card';
import { BoardCard } from '@/components/board-card';
import { Card, ListRow } from '@/components/card';
import { HangCard } from '@/components/hang-card';
import { IconButton } from '@/components/icon-button';
import { Screen } from '@/components/screen';
import { SectionHeader } from '@/components/section-header';
import { BoardSprayIcon, HangboardIcon } from '@/components/training-icons';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { WeekBars } from '@/components/week-bars';
import { greetingLines, sessionLine, sessionTitle, weekBars, weekSummary } from '@/lib/copy';
import { greeting } from '@/lib/greetings';
import { CASCADE_MS, fadeIn, LAYOUT_SETTLE, liftIn } from '@/lib/motion';
import { lastSessionForWorkout, sortWorkoutsByLastUsed } from '@/lib/store/selectors';
import { useClimb } from '@/lib/store/climb';
import { useStore } from '@/lib/store/store';
import { trainingLog, trainingStreak } from '@/lib/training-log';

const PREVIEW = 3;

/**
 * Home (design: page 03, home-home and its states). A few words that follow the clock, then
 * both ways to train at the same weight, whichever was used last on top: the last workout one
 * tap from running, the last problem one tap from lit. Below them this week and the three
 * latest sessions of either kind. An unfinished run comes first and stands in for the workout.
 * The parts lift in CASCADE_MS apart when Home mounts (under the splash hand-off at launch), and
 * the week's bars grow; Home stays mounted, so coming back to it replays nothing.
 */
export default function HomeScreen() {
  const router = useRouter();
  const workouts = useStore((s) => s.workouts);
  const sessions = useStore((s) => s.sessions);
  const climbHydrated = useClimb((s) => s.hydrated);
  const log = useClimb((s) => s.log);
  const setup = useClimb((s) => s.setup);
  const [run, setRun] = useActiveRun();
  const reduced = useReducedMotion();
  const enter = (step: number) => liftIn(step * CASCADE_MS, reduced);

  // Home stays mounted under everything else: refresh the clock on focus and foreground resume
  // so greetings, week bars, streaks and relative dates never go stale overnight.
  const [now, setNow] = useState(() => new Date());
  const refreshClock = useCallback(() => setNow(new Date()), []);
  useFocusEffect(refreshClock);
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') refreshClock();
    });
    return () => sub.remove();
  }, [refreshClock]);
  const hello = greeting(now);

  const sorted = useMemo(() => sortWorkoutsByLastUsed(workouts, sessions), [workouts, sessions]);
  const [next] = sorted;
  const last = useMemo(
    () => (next ? lastSessionForWorkout(sessions, next.id) : undefined),
    [sessions, next]
  );
  const training = useMemo(() => {
    const items = trainingLog(sessions, log);
    const streak = trainingStreak(items, now);
    return {
      items,
      week: weekBars(items, now),
      summary: weekSummary(items, streak, now),
      // Whichever way of training was used last leads.
      climbFirst: items[0]?.kind === 'climb',
    };
  }, [sessions, log, now]);
  const first = training.items.length === 0;
  // On the first run the other seeded classics are named, so Hang is worth a look.
  const others = sorted.slice(1, 3).map((w) => w.name);
  const more =
    others.length === 2
      ? `Two more classics wait in Hang: ${others[0]} and ${others[1]}.`
      : others.length === 1
        ? `One more classic waits in Hang: ${others[0]}.`
        : null;

  // When the unfinished card goes, the cards under it settle into place instead of jumping.
  const hang =
    next && !run ? (
      <Animated.View key="hang" layout={LAYOUT_SETTLE} entering={fadeIn()}>
        <HangCard workout={next} last={last} top={!training.climbFirst} first={first} />
      </Animated.View>
    ) : !run ? (
      <Animated.View key="hang-empty" layout={LAYOUT_SETTLE} entering={fadeIn()}>
        <Card className="p-6">
          <Text className="type-title">No workouts yet</Text>
          <Text className="type-sub mt-1 text-muted">
            Build your own, or start from a classic protocol.
          </Text>
          <View className="mt-4 flex-row gap-3">
            <Button className="flex-1" onPress={() => router.push('/workout/new')}>
              <Icon as={PlusIcon} size={20} className="text-on-action" />
              <Text>New workout</Text>
            </Button>
            <Button variant="outline" className="flex-1" onPress={() => router.push('/presets')}>
              <Text>Classics</Text>
            </Button>
          </View>
        </Card>
      </Animated.View>
    ) : null;
  const board = (
    <Animated.View key="board" layout={LAYOUT_SETTLE}>
      <BoardCard top={training.climbFirst} />
    </Animated.View>
  );

  return (
    <Screen tab contentClassName="gap-0">
      <Animated.View entering={enter(0)} className="flex-row items-start justify-between">
        <Text
          className="type-large text-[40px] leading-[41px] tracking-[-0.8px]"
          role="heading"
          accessibilityLabel={hello}>
          {greetingLines(hello)}
        </Text>
        {
          // Browsers cannot read QR codes with expo-camera, so scanning is a phone feature.
          Platform.OS === 'web' ? null : (
            <IconButton
              icon={QrCodeIcon}
              label="Scan a code"
              onPress={() => router.push('/scan')}
            />
          )
        }
      </Animated.View>

      <Animated.View entering={enter(1)} className="mt-7 gap-3">
        {run ? <ActiveRunCard run={run} onGone={() => setRun(null)} /> : null}
        {training.climbFirst ? (
          <>
            {board}
            {hang}
          </>
        ) : (
          <>
            {hang}
            {first && climbHydrated && !setup && more ? (
              <Text className="type-sub mb-3 mt-1 text-muted">{more}</Text>
            ) : null}
            {board}
          </>
        )}
      </Animated.View>

      {first ? null : (
        <>
          <Animated.View entering={enter(2)}>
            <SectionHeader title="This week" className="mt-9">
              <Text className="type-sub text-muted">{training.summary}</Text>
            </SectionHeader>
          </Animated.View>
          <WeekBars days={training.week} delayMs={2 * CASCADE_MS} className="mt-8" />

          <Animated.View entering={enter(3)}>
            <SectionHeader
              title="Recent"
              className="mt-6"
              actionLabel={training.items.length > PREVIEW ? 'View all' : undefined}
              onAction={() => router.push('/sessions')}
            />
            <View className="mt-4 gap-2">
              {training.items.slice(0, PREVIEW).map((item) => (
                <ListRow
                  key={`${item.kind}${item.id}`}
                  icon={item.kind === 'climb' ? BoardSprayIcon : HangboardIcon}
                  board={item.kind === 'climb'}
                  title={sessionTitle(item)}
                  sub={sessionLine(item, now)}
                  chevron
                  onPress={() =>
                    router.push(
                      item.kind === 'hang' ? `/session/${item.id}` : `/climb/session/${item.id}`
                    )
                  }
                />
              ))}
            </View>
          </Animated.View>
        </>
      )}
    </Screen>
  );
}

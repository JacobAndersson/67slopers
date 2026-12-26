import { useFocusEffect, useRouter } from 'expo-router';
import { ExportIcon } from 'phosphor-react-native/src/icons/Export';
import { PlusIcon } from 'phosphor-react-native/src/icons/Plus';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AppState, View } from 'react-native';

import { Card, ListRow } from '@/components/card';
import { DaySheet, type DayPart } from '@/components/day-sheet';
import { IconButton } from '@/components/icon-button';
import { Screen } from '@/components/screen';
import { Label } from '@/components/section-header';
import { SettingGroup, SettingRow } from '@/components/setting-row';
import { TabHeader } from '@/components/tab-header';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { DOT, plural, shortDay } from '@/lib/copy';
import { useStrength } from '@/lib/store/strength';
import { isoDay } from '@/lib/strength/sets';
import type { DayEntry } from '@/lib/strength/types';
import { effortLabel, formatKg, setLine } from '@/lib/strength/words';

function beforeLine(entry: DayEntry | undefined): string {
  if (!entry) return 'Weight, sleep, soreness, finger pain';
  const parts = [
    entry.bodyweightKg === undefined ? undefined : formatKg(entry.bodyweightKg),
    entry.sleepHours === undefined ? undefined : `${entry.sleepHours} h sleep`,
    entry.recovered === undefined ? undefined : `recovered ${entry.recovered}`,
    entry.soreness === undefined ? undefined : `soreness ${entry.soreness}`,
    entry.fingerPain === undefined ? undefined : `finger pain ${entry.fingerPain}`,
  ].filter(Boolean);
  return parts.join(DOT) || 'Weight, sleep, soreness, finger pain';
}

function afterLine(entry: DayEntry | undefined): string {
  const parts = [
    entry?.sessionEffort === undefined ? undefined : `effort ${effortLabel(entry.sessionEffort)}`,
    entry?.climbMinutes === undefined
      ? undefined
      : entry.climbMinutes === 0
        ? 'no climbing'
        : `${entry.climbMinutes} min climbing`,
    entry?.climbEffort === undefined
      ? undefined
      : `climbing effort ${effortLabel(entry.climbEffort)}`,
  ].filter(Boolean);
  return parts.join(DOT) || 'Session effort, and any climbing today';
}

/** The strength log: today's check-ins, and every exercise with its latest set. */
export default function StrengthScreen() {
  const router = useRouter();
  const exercises = useStrength((s) => s.exercises);
  const sets = useStrength((s) => s.sets);
  const days = useStrength((s) => s.days);
  const [part, setPart] = useState<DayPart | null>(null);
  // The day can change while the tab stays mounted.
  const [today, setToday] = useState(() => isoDay(new Date()));
  const refresh = useCallback(() => setToday(isoDay(new Date())), []);
  useFocusEffect(refresh);
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') refresh();
    });
    return () => sub.remove();
  }, [refresh]);

  const entry = days.find((d) => d.day === today);
  const rows = useMemo(
    () =>
      exercises
        .filter((e) => !e.archived)
        .map((exercise) => {
          const own = sets.filter((s) => s.exerciseId === exercise.id);
          return {
            exercise,
            last: own[0],
            todays: own.filter((s) => isoDay(s.at) === today).length,
          };
        })
        .sort((a, b) => ((a.last?.at ?? '') < (b.last?.at ?? '') ? 1 : -1)),
    [exercises, sets, today]
  );

  return (
    <Screen tab contentClassName="gap-0">
      <TabHeader title="Strength">
        <IconButton
          icon={ExportIcon}
          label="Export for Claude"
          onPress={() => router.push('/strength/export')}
        />
        <IconButton
          icon={PlusIcon}
          variant="primary"
          label="Add exercise"
          onPress={() => router.push('/strength/new')}
        />
      </TabHeader>

      <SettingGroup title="Today" className="mt-6">
        <SettingRow
          title="Before training"
          description={beforeLine(entry)}
          onPress={() => setPart('before')}
        />
        <SettingRow
          title="After training"
          description={afterLine(entry)}
          onPress={() => setPart('after')}
        />
      </SettingGroup>

      {rows.length > 0 ? (
        <>
          <Label className="mt-8">Exercises</Label>
          <View className="mt-3 gap-2">
            {rows.map(({ exercise, last, todays }) => (
              <ListRow
                key={exercise.id}
                title={exercise.name}
                sub={
                  last
                    ? `${todays ? `${plural(todays, 'set')} today` : shortDay(last.at)}${DOT}${setLine(last, exercise)}`
                    : 'No sets yet'
                }
                chevron
                onPress={() => router.push(`/strength/${exercise.id}`)}
              />
            ))}
          </View>
        </>
      ) : (
        <Card className="mt-6 p-6">
          <Text className="type-title">No exercises yet</Text>
          <Text className="type-sub mt-2 text-muted">
            Add what you train. Every set is saved with its load, grip, edge and effort.
          </Text>
          <Button className="mt-6" onPress={() => router.push('/strength/new')}>
            <Text>Add exercise</Text>
          </Button>
        </Card>
      )}

      <DaySheet part={part} day={today} onClose={() => setPart(null)} />
    </Screen>
  );
}

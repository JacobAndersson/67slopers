import { useRouter } from 'expo-router';
import { PlusIcon } from 'phosphor-react-native/src/icons/Plus';
import { useState } from 'react';
import { View } from 'react-native';

import { ListRow } from '@/components/card';
import { Field } from '@/components/field';
import { Screen } from '@/components/screen';
import { Label, LargeTitle } from '@/components/section-header';
import { Segmented } from '@/components/segmented';
import { SettingGroup, SettingRow } from '@/components/setting-row';
import { TopBar } from '@/components/top-bar';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { DOT } from '@/lib/copy';
import { useStrength } from '@/lib/store/strength';
import { GROUPS, STARTERS, type ExerciseInput } from '@/lib/strength/types';

const describe = (e: ExerciseInput) =>
  [
    GROUPS.find((g) => g.value === e.group)?.label,
    e.dose === 'seconds' ? 'timed' : 'reps',
    e.bodyweight ? 'added to bodyweight' : undefined,
    e.perHand ? 'one hand' : undefined,
  ]
    .filter(Boolean)
    .join(DOT);

/** Add an exercise: one of the usual ones in a tap, an old one back, or your own. */
export default function NewExerciseScreen() {
  const router = useRouter();
  const exercises = useStrength((s) => s.exercises);
  const addExercise = useStrength((s) => s.addExercise);
  const restoreExercise = useStrength((s) => s.restoreExercise);
  const [form, setForm] = useState<ExerciseInput>({
    name: '',
    group: 'fingers',
    dose: 'seconds',
    bodyweight: false,
    perHand: false,
  });
  const [error, setError] = useState<string | null>(null);

  const open = (id: string) => router.replace(`/strength/${id}`);
  const add = () => {
    const name = form.name.trim();
    if (!name) return setError('Give it a name');
    // Names tell exercises apart in the export.
    if (exercises.some((e) => e.name.toLowerCase() === name.toLowerCase())) {
      return setError('You already have one with this name');
    }
    open(addExercise({ ...form, name }).id);
  };

  const starters = STARTERS.filter((s) => !exercises.some((e) => e.name === s.name));
  const archived = exercises.filter((e) => e.archived);

  return (
    <Screen header={<TopBar />} contentClassName="gap-7">
      <LargeTitle title="Add exercise" />
      {archived.length ? (
        <View className="gap-2.5">
          <Label>Put back</Label>
          {archived.map((e) => (
            <ListRow
              key={e.id}
              title={e.name}
              sub={describe(e)}
              right={<Icon as={PlusIcon} size={20} />}
              onPress={() => {
                restoreExercise(e.id);
                open(e.id);
              }}
            />
          ))}
        </View>
      ) : null}
      {starters.length ? (
        <View className="gap-2.5">
          <Label>Common</Label>
          {starters.map((s) => (
            <ListRow
              key={s.name}
              title={s.name}
              sub={describe(s)}
              right={<Icon as={PlusIcon} size={20} />}
              onPress={() => open(addExercise(s).id)}
            />
          ))}
        </View>
      ) : null}
      <View className="gap-4">
        <Label>Your own</Label>
        <Field
          label="Name"
          value={form.name}
          error={error}
          onChangeText={(name) => {
            setError(null);
            setForm((f) => ({ ...f, name }));
          }}
        />
        <Segmented
          accessibilityLabel="Kind"
          options={GROUPS}
          value={form.group}
          onChange={(group) => setForm((f) => ({ ...f, group }))}
        />
        <Segmented
          accessibilityLabel="Counted in"
          options={[
            { value: 'seconds', label: 'Seconds' },
            { value: 'reps', label: 'Reps' },
          ]}
          value={form.dose}
          onChange={(dose) => setForm((f) => ({ ...f, dose }))}
        />
        <SettingGroup>
          <SettingRow
            title="Added to bodyweight"
            description="The load is on top of you, like a weighted pull-up"
            checked={form.bodyweight}
            onCheckedChange={(bodyweight) => setForm((f) => ({ ...f, bodyweight }))}
          />
          <SettingRow
            title="One hand at a time"
            description="Left and right are logged on their own"
            checked={form.perHand}
            onCheckedChange={(perHand) => setForm((f) => ({ ...f, perHand }))}
          />
        </SettingGroup>
        <Button size="lg" onPress={add}>
          <Text>Add</Text>
        </Button>
      </View>
    </Screen>
  );
}

import { useLocalSearchParams, useRouter } from 'expo-router';
import { BarbellIcon } from 'phosphor-react-native/src/icons/Barbell';
import { TrashIcon } from 'phosphor-react-native/src/icons/Trash';
import { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';

import { Card, ListRow } from '@/components/card';
import { Chip } from '@/components/chip';
import { ConfirmSheet } from '@/components/confirm-sheet';
import { Field } from '@/components/field';
import { IconButton } from '@/components/icon-button';
import { MissingScreen } from '@/components/missing-screen';
import { Screen } from '@/components/screen';
import { Label } from '@/components/section-header';
import { Segmented } from '@/components/segmented';
import { SettingGroup, SettingRow } from '@/components/setting-row';
import { Stepper } from '@/components/stepper';
import { EFFORTS, Scale } from '@/components/strength-scale';
import { StrengthTrend } from '@/components/strength-trend';
import { TopBar } from '@/components/top-bar';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { DOT, plural, shortDay } from '@/lib/copy';
import { formatClock } from '@/lib/dates';
import { useStore } from '@/lib/store/store';
import { useStrength } from '@/lib/store/strength';
import { LB_PER_KG } from '@/lib/load';
import { bestSet, bodyweightOn, byDay, isoDay, nextHand, trend } from '@/lib/strength/sets';
import { GRIPS, type Exercise, type StrengthSet } from '@/lib/strength/types';
import {
  HANDS,
  effortLabel,
  formatAmount,
  formatKg,
  setLine,
  variantLine,
} from '@/lib/strength/words';

type SetDraft = Omit<StrengthSet, 'id' | 'at' | 'exerciseId' | 'bodyweightKg'>;

/** The last set again, or a sensible first one. */
function firstDraft(exercise: Exercise, last: StrengthSet | undefined): SetDraft {
  if (last) {
    const { hand, grip, edgeMm, loadKg, amount, benchmark } = last;
    const again = isoDay(last.at) === isoDay(new Date());
    return {
      // A new day starts on the left; within one, the other hand is next.
      hand: again ? nextHand(hand) : exercise.perHand ? 'left' : 'both',
      grip,
      edgeMm,
      loadKg,
      amount: Math.max(1, amount),
      benchmark: again ? benchmark : undefined,
    };
  }
  return {
    hand: exercise.perHand ? 'left' : 'both',
    ...(exercise.group === 'fingers' ? { grip: 'half-crimp' as const, edgeMm: 20 } : {}),
    loadKg: exercise.bodyweight ? 0 : 20,
    amount: exercise.dose === 'seconds' ? 7 : 5,
  };
}

/** One exercise: log a set in a tap, see how it compares, and everything done before. */
export default function ExerciseScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const exercise = useStrength((s) => s.exercises.find((e) => e.id === id));
  const hydrated = useStrength((s) => s.hydrated);
  if (!hydrated) return <Screen header={<TopBar />}>{null}</Screen>;
  if (!exercise) {
    return (
      <MissingScreen
        icon={BarbellIcon}
        title={'This exercise is\nno longer here.'}
        body="It was removed from your list."
      />
    );
  }
  return <ExerciseLog key={exercise.id} exercise={exercise} />;
}

function ExerciseLog({ exercise }: { exercise: Exercise }) {
  const router = useRouter();
  const allSets = useStrength((s) => s.sets);
  const addSet = useStrength((s) => s.addSet);
  const deleteSet = useStrength((s) => s.deleteSet);
  const removeExercise = useStrength((s) => s.removeExercise);
  const sets = useMemo(
    () => allSets.filter((s) => s.exerciseId === exercise.id),
    [allSets, exercise.id]
  );
  const [draft, setDraft] = useState(() => firstDraft(exercise, sets[0]));
  const [removing, setRemoving] = useState(false);
  const [deleting, setDeleting] = useState<StrengthSet | null>(null);
  const [saved, setSaved] = useState<string | null>(null);
  const patch = (next: Partial<SetDraft>) => {
    setSaved(null);
    setDraft((d) => ({ ...d, ...next }));
  };

  const fingers = exercise.group === 'fingers';
  const variant = { ...draft, exerciseId: exercise.id };
  const enough = Math.max(1, draft.amount);
  const best = bestSet(sets, variant, enough);
  const points = trend(sets, variant, enough);
  const history = useMemo(() => byDay(sets), [sets]);

  const days = useStrength((s) => s.days);
  const setting = useStore((s) => s.settings.bodyweight);
  const bodyweightKg =
    bodyweightOn(days, isoDay(new Date())) ??
    (setting
      ? Math.round((setting.unit === 'kg' ? setting.value : setting.value / LB_PER_KG) * 100) / 100
      : undefined);

  const save = () => {
    const set = addSet({
      ...draft,
      note: draft.note?.trim() || undefined,
      exerciseId: exercise.id,
      bodyweightKg,
    });
    const beaten = best && draft.amount > 0 && draft.loadKg > best.loadKg;
    setSaved(
      `${draft.amount === 0 ? 'Saved as a failed try' : `Saved ${setLine(set, exercise)}`}${beaten ? `${DOT}your best yet` : ''}`
    );
    // Effort and note belong to the set just done; the rest is most likely the same again.
    setDraft((d) => ({ ...d, hand: nextHand(d.hand), effort: undefined, note: undefined }));
  };

  return (
    <Screen
      header={
        <TopBar
          title={exercise.name}
          right={
            <IconButton
              icon={TrashIcon}
              label="Remove exercise"
              onPress={() => setRemoving(true)}
            />
          }
        />
      }
      footer={
        <View className="gap-2.5">
          <View className="min-h-5 flex-row justify-between gap-3">
            <Text className="type-caption shrink text-muted" accessibilityLiveRegion="polite">
              {saved ?? ''}
            </Text>
            <SinceLastSet at={allSets[0]?.at} />
          </View>
          <Button size="lg" onPress={save}>
            <Text>Save set</Text>
          </Button>
        </View>
      }
      contentClassName="gap-5">
      {exercise.perHand ? (
        <Segmented
          accessibilityLabel="Hand"
          height={56}
          options={HANDS}
          value={draft.hand}
          onChange={(hand) => patch({ hand })}
        />
      ) : null}
      <Stepper
        label={exercise.bodyweight ? 'Added to bodyweight, kg' : 'Load, kg'}
        value={draft.loadKg}
        onChange={(loadKg) => patch({ loadKg })}
        min={exercise.bodyweight ? -100 : 0}
        max={300}
        step={0.5}
        inputMode="decimal"
        format={(kg) => formatKg(kg, exercise.bodyweight)}
        hint={
          exercise.bodyweight && bodyweightKg === undefined
            ? 'Add your bodyweight under Before training, so the full load is known.'
            : undefined
        }
      />
      <Stepper
        label={exercise.dose === 'seconds' ? 'Seconds held' : 'Reps'}
        value={draft.amount}
        onChange={(amount) => patch({ amount })}
        min={0}
        max={600}
        format={(n) => (n === 0 ? 'Failed' : formatAmount(n, exercise.dose))}
      />
      {fingers ? (
        <>
          <Stepper
            label={draft.grip === 'pinch' ? 'Block width, mm' : 'Edge depth, mm'}
            value={draft.edgeMm ?? 20}
            onChange={(edgeMm) => patch({ edgeMm })}
            min={4}
            max={150}
            format={(mm) => `${mm} mm`}
          />
          <View className="flex-row flex-wrap gap-2">
            {GRIPS.map((g) => (
              <Chip
                key={g.value}
                label={g.label}
                selected={draft.grip === g.value}
                onPress={() => patch({ grip: g.value })}
              />
            ))}
          </View>
        </>
      ) : null}
      <Scale
        label="Effort"
        ends={['easy', 'nothing left']}
        steps={EFFORTS}
        value={draft.effort}
        onChange={(effort) => patch({ effort })}
      />
      <SettingGroup>
        <SettingRow
          title="Max test"
          description="Done fresh, to compare with the next one"
          checked={!!draft.benchmark}
          onCheckedChange={(on) => patch({ benchmark: on || undefined })}
        />
      </SettingGroup>
      <Field
        label="Note"
        value={draft.note ?? ''}
        onChangeText={(note) => patch({ note })}
        placeholder="Slipped, pain, different block"
      />

      {best ? (
        <Card className="gap-4 p-5">
          <View className="gap-0.5">
            <Text className="type-caption text-muted">
              Best for {formatAmount(enough, exercise.dose)} or more
            </Text>
            <Text className="type-bignum text-[28px] leading-[30px]">
              {formatKg(best.loadKg, exercise.bodyweight)}
            </Text>
            <Text className="type-caption text-muted">
              {[variantLine(variant), shortDay(best.at)].filter(Boolean).join(DOT)}
            </Text>
          </View>
          <StrengthTrend points={points} bodyweight={exercise.bodyweight} />
        </Card>
      ) : null}

      {history.map(({ day, sets: list }) => (
        <View key={day} className="gap-2">
          <Label>
            {shortDay(list[0].at)} · {plural(list.length, 'set')}
          </Label>
          {list.map((set) => (
            <ListRow
              key={set.id}
              height={64}
              title={
                set.amount === 0
                  ? `${formatKg(set.loadKg, exercise.bodyweight)}, failed`
                  : setLine(set, exercise)
              }
              sub={
                [
                  variantLine(set),
                  set.effort === undefined ? undefined : `effort ${effortLabel(set.effort)}`,
                  set.benchmark ? 'max test' : undefined,
                  set.note,
                ]
                  .filter(Boolean)
                  .join(DOT) || undefined
              }
              right={<Icon as={TrashIcon} size={20} className="text-muted" />}
              accessibilityLabel={`Delete ${setLine(set, exercise)}`}
              onPress={() => setDeleting(set)}
            />
          ))}
        </View>
      ))}

      <ConfirmSheet
        open={!!deleting}
        onClose={() => setDeleting(null)}
        title="Delete this set?"
        body={deleting ? setLine(deleting, exercise) : ''}
        safe={{ label: 'Keep it', onPress: () => setDeleting(null) }}
        destructive={{
          label: 'Delete set',
          onPress: () => {
            if (deleting) deleteSet(deleting.id);
            setDeleting(null);
            setSaved(null);
          },
        }}
      />
      <ConfirmSheet
        open={removing}
        onClose={() => setRemoving(false)}
        title={`Remove ${exercise.name}?`}
        body={
          sets.length
            ? 'It leaves your list. Its sets stay in the log, and you can put it back.'
            : 'It has no sets yet.'
        }
        safe={{ label: 'Keep it', onPress: () => setRemoving(false) }}
        destructive={{
          label: 'Remove exercise',
          onPress: () => {
            setRemoving(false);
            if (router.canGoBack()) router.back();
            else router.replace('/strength');
            removeExercise(exercise.id);
          },
        }}
      />
    </Screen>
  );
}

/** Time since the last set of any exercise, while it can still be a rest. */
function SinceLastSet({ at }: { at: string | undefined }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!at) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [at]);
  if (!at) return null;
  const seconds = Math.max(0, (now - Date.parse(at)) / 1000);
  if (seconds > 1800) return null;
  return <Text className="type-caption">Rest {formatClock(seconds)}</Text>;
}

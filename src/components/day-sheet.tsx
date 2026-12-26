import { useState } from 'react';

import { Field } from '@/components/field';
import { Sheet } from '@/components/sheet';
import { EFFORTS, ONE_TO_FIVE, Scale, ZERO_TO_FIVE } from '@/components/strength-scale';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { useStore } from '@/lib/store/store';
import { useStrength } from '@/lib/store/strength';
import type { DayEntry } from '@/lib/strength/types';

export type DayPart = 'before' | 'after';

type Draft = Omit<DayEntry, 'day' | 'bodyweightKg' | 'sleepHours' | 'climbMinutes'> & {
  bodyweight: string;
  sleep: string;
  climb: string;
};

const text = (n: number | undefined) => (n === undefined ? '' : String(n));

/** Empty is undefined; anything that is not a number in range is null. */
function number(input: string, min: number, max: number): number | undefined | null {
  const trimmed = input.trim().replace(',', '.');
  if (!trimmed) return undefined;
  const value = Number(trimmed);
  return Number.isFinite(value) && value >= min && value <= max ? value : null;
}

/**
 * The day around the sets: before training (weight, sleep, how the body feels) or after it (how
 * hard it was, and any climbing). Both write the same day entry, and everything can be skipped.
 */
export function DaySheet({
  part,
  day,
  onClose,
}: {
  part: DayPart | null;
  day: string;
  onClose: () => void;
}) {
  const setDay = useStrength((s) => s.setDay);
  const setSettings = useStore((s) => s.setSettings);
  const [draft, setDraft] = useState<Draft>({ bodyweight: '', sleep: '', climb: '' });
  const [error, setError] = useState<string | null>(null);
  // Keeps its content while the sheet slides away.
  const [shown, setShown] = useState<DayPart>('before');

  const [was, setWas] = useState<DayPart | null>(null);
  if (part !== was) {
    setWas(part);
    if (part) {
      const entry = useStrength.getState().days.find((d) => d.day === day);
      setShown(part);
      setError(null);
      setDraft({
        ...entry,
        bodyweight: text(entry?.bodyweightKg),
        sleep: text(entry?.sleepHours),
        climb: text(entry?.climbMinutes),
      });
    }
  }
  const patch = (next: Partial<Draft>) => {
    setError(null);
    setDraft((d) => ({ ...d, ...next }));
  };

  const save = () => {
    if (shown === 'before') {
      const bodyweightKg = number(draft.bodyweight, 25, 200);
      const sleepHours = number(draft.sleep, 0, 24);
      if (bodyweightKg === null) return setError('Enter your weight in kg, such as 72.5');
      if (sleepHours === null) return setError('Enter your sleep in hours, such as 7.5');
      const { recovered, soreness, fingerPain, note } = draft;
      setDay(day, { bodyweightKg, sleepHours, recovered, soreness, fingerPain, note });
      // The hang timer writes the weight in Settings onto its sessions, so keep them the same.
      if (bodyweightKg !== undefined) {
        setSettings({ bodyweight: { value: bodyweightKg, unit: 'kg' } });
      }
    } else {
      const climbMinutes = number(draft.climb, 0, 1440);
      if (climbMinutes === null) return setError('Enter the minutes, or 0 for none');
      const { sessionEffort, climbEffort, note } = draft;
      setDay(day, { climbMinutes, sessionEffort, climbEffort, note });
    }
    onClose();
  };

  return (
    <Sheet
      open={part !== null}
      onClose={onClose}
      title={shown === 'before' ? 'Before training' : 'After training'}>
      {shown === 'before' ? (
        <>
          <Field
            label="Bodyweight in kg"
            value={draft.bodyweight}
            onChangeText={(bodyweight) => patch({ bodyweight })}
            keyboardType="decimal-pad"
          />
          <Field
            label="Sleep in hours"
            value={draft.sleep}
            onChangeText={(sleep) => patch({ sleep })}
            keyboardType="decimal-pad"
          />
          <Scale
            label="Recovered"
            ends={['wrecked', 'fresh']}
            steps={ONE_TO_FIVE}
            value={draft.recovered}
            onChange={(recovered) => patch({ recovered })}
          />
          <Scale
            label="Muscle soreness"
            ends={['none', 'severe']}
            steps={ZERO_TO_FIVE}
            value={draft.soreness}
            onChange={(soreness) => patch({ soreness })}
          />
          <Scale
            label="Finger pain"
            ends={['none', 'severe']}
            steps={ZERO_TO_FIVE}
            value={draft.fingerPain}
            onChange={(fingerPain) => patch({ fingerPain })}
          />
        </>
      ) : (
        <>
          <Scale
            label="Strength session effort"
            ends={['easy', 'nothing left']}
            steps={EFFORTS}
            value={draft.sessionEffort}
            onChange={(sessionEffort) => patch({ sessionEffort })}
          />
          <Field
            label="Climbing today, in minutes"
            value={draft.climb}
            onChangeText={(climb) => patch({ climb })}
            keyboardType="number-pad"
            hint="0 if you did not climb. It explains tired days."
          />
          <Scale
            label="Climbing effort"
            ends={['easy', 'nothing left']}
            steps={EFFORTS}
            value={draft.climbEffort}
            onChange={(climbEffort) => patch({ climbEffort })}
          />
        </>
      )}
      <Field
        label="Note"
        value={draft.note ?? ''}
        onChangeText={(note) => patch({ note: note || undefined })}
        placeholder="Which finger hurts, skin, illness, stress"
      />
      {error ? (
        <Text className="type-caption" accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : null}
      <Button size="lg" onPress={save}>
        <Text>Save</Text>
      </Button>
    </Sheet>
  );
}

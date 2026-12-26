import { View } from 'react-native';

import { Segmented } from '@/components/segmented';
import { Text } from '@/components/ui/text';

export const ZERO_TO_FIVE = [0, 1, 2, 3, 4, 5];
export const ONE_TO_FIVE = [1, 2, 3, 4, 5];
/** Effort: the first step stands for everything easier. */
export const EFFORTS = [5, 6, 7, 8, 9, 10];

/**
 * A row of numbers with what the ends mean. Nothing is chosen until it is tapped, so a value
 * that was never given is never stored; tapping the chosen one clears it.
 */
export function Scale({
  label,
  ends,
  steps,
  value,
  onChange,
}: {
  label: string;
  /** What the lowest and highest numbers mean. */
  ends: [string, string];
  steps: number[];
  value: number | undefined;
  onChange: (value: number | undefined) => void;
}) {
  return (
    <View className="gap-2">
      <View className="flex-row items-baseline justify-between gap-3">
        <Text className="type-body-b">{label}</Text>
        <Text className="type-caption shrink text-right text-muted">
          {ends[0]} to {ends[1]}
        </Text>
      </View>
      <Segmented
        accessibilityLabel={label}
        options={steps.map((n) => ({
          value: String(n),
          label: steps === EFFORTS && n === 5 ? '≤5' : String(n),
        }))}
        value={value === undefined ? null : String(value)}
        onChange={(next) => onChange(Number(next) === value ? undefined : Number(next))}
      />
    </View>
  );
}

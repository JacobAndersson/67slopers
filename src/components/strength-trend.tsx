import { useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { Text } from '@/components/ui/text';
import { formatShortDate } from '@/lib/dates';
import type { TrendPoint } from '@/lib/strength/sets';
import { formatKg } from '@/lib/strength/words';
import { useAppTheme } from '@/lib/use-theme';

const HEIGHT = 120;
const PAD = 8;

/** The heaviest set of each day on a true time axis, so a break shows as a gap. */
export function StrengthTrend({
  points,
  bodyweight,
}: {
  points: TrendPoint[];
  bodyweight: boolean;
}) {
  const { theme } = useAppTheme();
  const [width, setWidth] = useState(0);
  if (points.length < 2) return null;

  const loads = points.map((p) => p.loadKg);
  const low = Math.min(...loads);
  const high = Math.max(...loads);
  const times = points.map((p) => Date.parse(p.at));
  const first = times[0];
  const span = times[times.length - 1] - first || 1;
  const x = (i: number) => PAD + ((times[i] - first) / span) * (width - 2 * PAD);
  const y = (kg: number) =>
    high === low ? HEIGHT / 2 : PAD + (1 - (kg - low) / (high - low)) * (HEIGHT - 2 * PAD);
  const line = points.map((p, i) => `${i ? 'L' : 'M'}${x(i)},${y(p.loadKg)}`).join('');

  return (
    <View
      accessible
      accessibilityLabel={`Top load per day, from ${formatKg(loads[0], bodyweight)} to ${formatKg(loads[loads.length - 1], bodyweight)}`}>
      <View className="flex-row gap-3">
        <View style={{ height: HEIGHT }} className="justify-between">
          <Text className="type-caption text-muted">{formatKg(high, bodyweight)}</Text>
          {high === low ? null : (
            <Text className="type-caption text-muted">{formatKg(low, bodyweight)}</Text>
          )}
        </View>
        <View
          className="flex-1"
          style={{ height: HEIGHT }}
          onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
          {width > 0 ? (
            <Svg width={width} height={HEIGHT}>
              <Path
                d={line}
                stroke={theme.text}
                strokeWidth={2.5}
                strokeLinejoin="round"
                strokeLinecap="round"
                fill="none"
              />
              {points.map((p, i) => (
                <Circle key={p.day} cx={x(i)} cy={y(p.loadKg)} r={3.5} fill={theme.text} />
              ))}
            </Svg>
          ) : null}
        </View>
      </View>
      <View className="mt-2 flex-row justify-between">
        <Text className="type-caption text-muted">{formatShortDate(points[0].at)}</Text>
        <Text className="type-caption text-muted">
          {formatShortDate(points[points.length - 1].at)}
        </Text>
      </View>
    </View>
  );
}

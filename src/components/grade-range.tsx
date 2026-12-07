import { useCallback, useEffect, useMemo, useState } from 'react';
import { View, type LayoutChangeEvent } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { Text } from '@/components/ui/text';
import { gradeLabel, type GradeScale } from '@/lib/moonboard/grades';
import { cn } from '@/lib/utils';

type GradeRangeProps = {
  /** Problems per grade index, for the bars. */
  histogram: number[];
  /** The grades that exist on this board: the ends of the track. */
  bounds: [number, number];
  min: number;
  max: number;
  scale: GradeScale;
  onChange: (min: number, max: number) => void;
};

const BAR_HEIGHT = 72;

/**
 * A grade range with the real spread of problems above it. Touch anywhere on the bars or
 * the track and the nearer end follows the finger on the UI thread; JS only runs when the
 * selected grade bucket actually changes.
 */
export function GradeRange({ histogram, bounds, min, max, scale, onChange }: GradeRangeProps) {
  const [width, setWidth] = useState(0);
  const grades = Array.from(
    { length: Math.max(1, bounds[1] - bounds[0] + 1) },
    (_, i) => bounds[0] + i
  );
  const peak = Math.max(1, ...grades.map((g) => histogram[g] ?? 0));
  const step = width / grades.length;
  const low = Math.min(bounds[1], Math.max(min, bounds[0]));
  const high = Math.max(low, Math.min(max, bounds[1]));

  const dragging = useSharedValue<'min' | 'max'>('min');
  const boundsMin = useSharedValue(bounds[0]);
  const boundsMax = useSharedValue(bounds[1]);
  const stepShared = useSharedValue(step);
  const widthShared = useSharedValue(width);
  const lowShared = useSharedValue(low);
  const highShared = useSharedValue(high);

  useEffect(() => {
    boundsMin.set(bounds[0]);
    boundsMax.set(bounds[1]);
    stepShared.set(step);
    widthShared.set(width);
    lowShared.set(low);
    highShared.set(high);
  }, [
    bounds,
    step,
    width,
    low,
    high,
    boundsMin,
    boundsMax,
    stepShared,
    widthShared,
    lowShared,
    highShared,
  ]);

  const commit = useCallback(
    (nextMin: number, nextMax: number) => {
      onChange(nextMin, nextMax);
    },
    [onChange]
  );

  const pan = useMemo(() => {
    const gradeAtWorklet = (x: number) => {
      'worklet';
      const s = stepShared.get();
      if (s <= 0 || !Number.isFinite(x)) return null;
      const bMin = boundsMin.get();
      const bMax = boundsMax.get();
      const count = Math.max(1, bMax - bMin + 1);
      return bMin + Math.min(count - 1, Math.max(0, Math.floor(x / s)));
    };
    const apply = (grade: number) => {
      'worklet';
      const curLow = lowShared.get();
      const curHigh = highShared.get();
      const nextLow = dragging.get() === 'min' ? Math.min(grade, curHigh) : curLow;
      const nextHigh = dragging.get() === 'max' ? Math.max(grade, curLow) : curHigh;
      if (nextLow === curLow && nextHigh === curHigh) return;
      lowShared.set(nextLow);
      highShared.set(nextHigh);
      scheduleOnRN(commit, nextLow, nextHigh);
    };
    return Gesture.Pan()
      .minDistance(0)
      .onBegin((event) => {
        const grade = gradeAtWorklet(event.x);
        if (grade === null) return;
        const curLow = lowShared.get();
        const curHigh = highShared.get();
        dragging.set(Math.abs(grade - curLow) <= Math.abs(grade - curHigh) ? 'min' : 'max');
        apply(grade);
      })
      .onUpdate((event) => {
        const grade = gradeAtWorklet(event.x);
        if (grade !== null) apply(grade);
      });
  }, [boundsMax, boundsMin, commit, dragging, highShared, lowShared, stepShared]);

  const activeTrackStyle = useAnimatedStyle(() => {
    const w = widthShared.get();
    const s = stepShared.get();
    const left = (lowShared.get() - boundsMin.get() + 0.5) * s;
    const span = Math.max(0, highShared.get() - lowShared.get()) * s;
    return {
      transform: [{ translateX: left }, { scaleX: w > 0 ? span / w : 0 }],
    };
  });
  const lowThumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: (lowShared.get() - boundsMin.get() + 0.5) * stepShared.get() - 14 }],
  }));
  const highThumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: (highShared.get() - boundsMin.get() + 0.5) * stepShared.get() - 14 }],
  }));
  const thumbStyles = [lowThumbStyle, highThumbStyle] as const;

  return (
    <GestureDetector gesture={pan}>
      <View
        accessible={false}
        className="gap-3"
        onLayout={(event: LayoutChangeEvent) => setWidth(event.nativeEvent.layout.width)}>
        <View
          pointerEvents="none"
          className="flex-row items-end gap-1.5"
          style={{ height: BAR_HEIGHT }}>
          {grades.map((grade) => (
            <View
              key={grade}
              className={cn(
                'flex-1 rounded-full',
                grade >= low && grade <= high ? 'bg-text' : 'bg-track'
              )}
              style={{ height: Math.max(6, ((histogram[grade] ?? 0) / peak) * BAR_HEIGHT) }}
            />
          ))}
        </View>
        <View pointerEvents="box-none" className="h-7 justify-center">
          <View pointerEvents="none" className="h-1.5 rounded-full bg-track" />
          {width > 0 ? (
            <>
              <Animated.View
                pointerEvents="none"
                className="absolute left-0 h-1.5 rounded-full bg-text"
                style={[{ width, transformOrigin: 'left' }, activeTrackStyle]}
              />
              {[low, high].map((grade, index) => {
                const end = index === 0 ? 'min' : 'max';
                // Each end is its own slider for a screen reader: swipe up or down to move it.
                const nudge = (by: 1 | -1) => {
                  const next = Math.min(bounds[1], Math.max(bounds[0], grade + by));
                  if (end === 'min') onChange(Math.min(next, high), high);
                  else onChange(low, Math.max(next, low));
                };
                return (
                  <Animated.View
                    key={index}
                    accessible
                    accessibilityRole="adjustable"
                    accessibilityLabel={index === 0 ? 'Easiest grade' : 'Hardest grade'}
                    accessibilityValue={{ text: gradeLabel(grade, scale) }}
                    accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
                    onAccessibilityAction={(event) =>
                      nudge(event.nativeEvent.actionName === 'increment' ? 1 : -1)
                    }
                    className="absolute left-0 size-7 rounded-full border-2 border-text bg-surface"
                    style={thumbStyles[index]}
                  />
                );
              })}
            </>
          ) : null}
        </View>
        <View pointerEvents="none" className="flex-row justify-between">
          <Text className="type-caption text-muted">{gradeLabel(bounds[0], scale)}</Text>
          <Text className="type-caption text-muted">{gradeLabel(bounds[1], scale)}</Text>
        </View>
      </View>
    </GestureDetector>
  );
}

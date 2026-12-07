import * as Haptics from 'expo-haptics';
import { useKeepAwake } from 'expo-keep-awake';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { MountainsIcon } from 'phosphor-react-native/src/icons/Mountains';
import { useCallback, useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Line, Path } from 'react-native-svg';

import { MetricGrid } from '@/components/metric-grid';
import { MissingScreen } from '@/components/missing-screen';
import { Screen } from '@/components/screen';
import { LargeTitle } from '@/components/section-header';
import { Segmented } from '@/components/segmented';
import { TopBar } from '@/components/top-bar';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { useMotionSamples } from '@/hooks/use-motion-samples';
import { EASE_OUT } from '@/lib/motion';
import { useAppTheme } from '@/lib/use-theme';
import { cn } from '@/lib/utils';
import { angleKind, edgeAngle, edgePoseIssue, type WallEdge } from '@/lib/wall-photos/geometry';
import { formatAngle, steadyEdgeReading, steadyProgress } from '@/lib/wall-photos/meta';
import { getWall, saveWall } from '@/lib/wall-photos/storage';
import type { WallReading } from '@/lib/wall-photos/types';

type Phase = 'live' | 'armed' | 'locked';

const DIAL_SIZE = 200;
const PIVOT_X = DIAL_SIZE / 2;
const PIVOT_Y = 122;
const ARM_LEN = 88;

/** Maps wall angle to the visual tilt of the drawn wall line around its bottom pivot. */
const visualTiltFor = (angle: number, edge: WallEdge) => {
  const clamped = Math.max(-45, Math.min(95, angle));
  return edge === 'left' ? clamped : -clamped;
};

/**
 * Side-edge wall inclinometer: press either long edge of the phone straight up the wall's fall
 * line, then tap Lock angle. Waits for one full still second after the tap so hand movement and
 * tap jiggle never enter the reading.
 */
export default function MeasureScreen() {
  useKeepAwake();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { theme } = useAppTheme();
  const reducedMotion = useReducedMotion();
  const { id } = useLocalSearchParams<{ id: string }>();

  const [wall] = useState(() => getWall(id));
  const [edge, setEdge] = useState<WallEdge>('left');
  const [phase, setPhase] = useState<Phase>('live');
  const [locked, setLocked] = useState<WallReading | null>(null);
  const armedAtRef = useRef(0);

  const tiltDeg = useSharedValue(0);
  const lockFill = useSharedValue(0);

  const { latest, available, reset } = useMotionSamples(
    !!wall && phase !== 'locked',
    (samples, now) => {
      if (phase !== 'armed') return;
      const armedAt = armedAtRef.current;
      const reading = steadyEdgeReading(samples, now, edge, armedAt);
      if (reading) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
        lockFill.set(1);
        tiltDeg.set(visualTiltFor(reading.angle, edge));
        setLocked(reading);
        setPhase('locked');
        return;
      }
      const p = steadyProgress(samples, now, armedAt);
      lockFill.set(reducedMotion ? p : withTiming(p, { duration: 110, easing: EASE_OUT }));
    },
    (sample) => {
      if (phase === 'locked') return;
      if (edgePoseIssue(sample.gravity) !== null) return;
      const next = visualTiltFor(edgeAngle(sample.gravity, edge), edge);
      tiltDeg.set(reducedMotion ? next : withTiming(next, { duration: 50, easing: EASE_OUT }));
    }
  );

  // Snap the dial when switching edges while already holding a sample.
  useEffect(() => {
    if (phase === 'locked' && locked) {
      tiltDeg.set(visualTiltFor(locked.angle, edge));
    } else if (latest && edgePoseIssue(latest.gravity) === null) {
      tiltDeg.set(visualTiltFor(edgeAngle(latest.gravity, edge), edge));
    }
  }, [edge, latest, locked, phase, tiltDeg]);

  const armStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${tiltDeg.get()}deg` }],
  }));

  const progressStyle = useAnimatedStyle(() => ({
    transform: [{ scaleX: lockFill.get() }],
  }));

  const onSelectEdge = useCallback(
    (next: WallEdge) => {
      if (next === edge) return;
      setEdge(next);
      setLocked(null);
      setPhase('live');
      lockFill.set(0);
      reset();
    },
    [edge, lockFill, reset]
  );

  const onArm = () => {
    reset();
    armedAtRef.current = performance.now();
    lockFill.set(0);
    setLocked(null);
    setPhase('armed');
  };

  const onCancelArm = () => {
    lockFill.set(0);
    setPhase('live');
  };

  const onRedo = () => {
    reset();
    lockFill.set(0);
    setLocked(null);
    setPhase('live');
  };

  if (!wall) {
    return (
      <MissingScreen
        icon={MountainsIcon}
        title="This wall is gone."
        body="It was deleted, with its photos."
        action="Back to wall photos"
        onAction={() => (router.canGoBack() ? router.back() : router.replace('/walls'))}
      />
    );
  }

  const poseIssue = phase === 'locked' ? null : latest ? edgePoseIssue(latest.gravity) : null;
  const liveAngle = latest && poseIssue === null ? edgeAngle(latest.gravity, edge) : null;
  const shownAngle = phase === 'locked' && locked ? locked.angle : liveAngle;

  const poseMessage =
    available === false
      ? 'This phone has no motion sensor.'
      : poseIssue === 'flat'
        ? 'Hold the phone upright on its edge.'
        : poseIssue === 'upsideDown'
          ? 'Point the top of the phone up.'
          : null;

  const onSave = () => {
    const current = getWall(id);
    if (!current || !locked) return;
    saveWall({
      ...current,
      measured: {
        method: 'edge',
        edge,
        angle: locked.angle,
        reading: locked,
        at: new Date().toISOString(),
      },
    });
    router.back();
  };

  const subtitle =
    available === false
      ? 'This phone has no motion sensor.'
      : phase === 'locked'
        ? `Measured with the ${edge} edge against the wall.`
        : phase === 'armed'
          ? `Hold the ${edge} edge flat and still along the wall…`
          : `Press the ${edge} edge flat along the wall, straight up the slope, then lock.`;

  const edgeBarActive = phase === 'locked' || (latest !== null && poseIssue === null);

  return (
    <View className="flex-1 bg-canvas">
      <Screen
        header={<TopBar left="close" title={wall.name} />}
        contentClassName="gap-6"
        footer={
          phase === 'locked' && locked ? (
            <View className="gap-3">
              <Button size="lg" onPress={onSave}>
                <Text>Save {formatAngle(locked.angle, 1)}</Text>
              </Button>
              <Button size="lg" variant="outline" onPress={onRedo}>
                <Text>Measure again</Text>
              </Button>
            </View>
          ) : phase === 'armed' ? (
            <Button size="lg" variant="outline" onPress={onCancelArm}>
              <Text>Cancel</Text>
            </Button>
          ) : (
            <Button size="lg" disabled={available === false} onPress={onArm}>
              <Text>Lock angle</Text>
            </Button>
          )
        }>
        <LargeTitle
          title={
            phase === 'locked' ? 'Measured' : phase === 'armed' ? 'Hold still' : 'Measure the wall'
          }
          sub={subtitle}
        />

        <Segmented
          options={[
            { value: 'left', label: 'Left edge' },
            { value: 'right', label: 'Right edge' },
          ]}
          value={edge}
          onChange={onSelectEdge}
        />

        <View className="items-center rounded-card border border-line bg-surface px-6 pb-6 pt-5">
          {/* Live wall-profile inclinometer: dashed plumb line + tilting wall arm. */}
          <View
            className="items-center justify-center"
            style={{ width: DIAL_SIZE, height: DIAL_SIZE - 16 }}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants">
            <Svg
              width={DIAL_SIZE}
              height={DIAL_SIZE - 16}
              style={{ position: 'absolute', left: 0, top: 0 }}>
              {/* 90° reference arc in the overhang direction */}
              <Path
                d={
                  edge === 'left'
                    ? `M ${PIVOT_X} ${PIVOT_Y - 72} A 72 72 0 0 1 ${PIVOT_X + 72} ${PIVOT_Y}`
                    : `M ${PIVOT_X} ${PIVOT_Y - 72} A 72 72 0 0 0 ${PIVOT_X - 72} ${PIVOT_Y}`
                }
                fill="none"
                stroke={theme.line2}
                strokeWidth={1.5}
              />
              {/* Plumb vertical reference (0°) */}
              <Line
                x1={PIVOT_X}
                y1={PIVOT_Y}
                x2={PIVOT_X}
                y2={PIVOT_Y - ARM_LEN - 4}
                stroke={theme.line2}
                strokeWidth={1.5}
                strokeDasharray="4 4"
              />
              {/* Floor / roof reference line */}
              <Line
                x1={16}
                y1={PIVOT_Y}
                x2={DIAL_SIZE - 16}
                y2={PIVOT_Y}
                stroke={theme.muted}
                strokeWidth={1.5}
              />
            </Svg>

            {/* Rotating wall arm driven at 50 Hz on the UI thread */}
            <Animated.View
              style={[
                {
                  position: 'absolute',
                  left: PIVOT_X - 3,
                  top: PIVOT_Y - ARM_LEN,
                  width: 6,
                  height: ARM_LEN,
                  borderRadius: 3,
                  backgroundColor: poseIssue ? theme.muted : theme.text,
                  opacity: poseIssue ? 0.35 : 1,
                  transformOrigin: 'bottom',
                },
                armStyle,
              ]}
            />

            <Svg
              width={DIAL_SIZE}
              height={DIAL_SIZE - 16}
              pointerEvents="none"
              style={{ position: 'absolute', left: 0, top: 0 }}>
              <Circle cx={PIVOT_X} cy={PIVOT_Y} r={5} fill={theme.text} />
            </Svg>
          </View>

          <View className="mt-1 w-full items-center" accessibilityLiveRegion="polite">
            <Text
              className="type-timer w-full text-center text-[76px] leading-[82px] tracking-[-2.5px]"
              numberOfLines={1}
              adjustsFontSizeToFit
              allowFontScaling={false}
              accessibilityLabel={
                shownAngle !== null
                  ? `Angle ${formatAngle(shownAngle, 1)}, ${angleKind(shownAngle)}`
                  : 'Waiting for sensor reading'
              }>
              {shownAngle !== null ? formatAngle(shownAngle, 1) : '–'}
            </Text>
            <Text className="type-sub mt-1 text-muted">
              {poseMessage ??
                (shownAngle !== null ? `${angleKind(shownAngle)} · past vertical` : 'Waiting…')}
            </Text>
          </View>

          {phase === 'armed' ? (
            <View className="mt-5 w-full gap-2">
              <View className="h-2 w-full overflow-hidden rounded-full bg-track">
                <Animated.View
                  className="h-2 w-full rounded-full bg-action"
                  style={[{ transformOrigin: 'left' }, progressStyle]}
                />
              </View>
              <Text className="type-caption text-center text-muted">
                {poseIssue ? poseMessage : 'Waiting for 1 steady second…'}
              </Text>
            </View>
          ) : null}
        </View>

        {phase === 'locked' && locked ? (
          <MetricGrid
            items={[
              { label: 'Edge used', value: edge === 'left' ? 'Left edge' : 'Right edge' },
              { label: 'Steadiness', value: `±${locked.spread.toFixed(2)}°` },
            ]}
          />
        ) : null}
      </Screen>

      {/* Highlights the physical side of the phone that should press against the wall. */}
      <View
        pointerEvents="none"
        className={cn(
          'absolute w-[5px]',
          edge === 'left' ? 'left-0 rounded-r-full' : 'right-0 rounded-l-full',
          edgeBarActive ? 'bg-action' : 'bg-line-strong'
        )}
        style={{ top: insets.top + 76, bottom: insets.bottom + 112 }}
      />
    </View>
  );
}

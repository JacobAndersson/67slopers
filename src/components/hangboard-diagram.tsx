import { Fragment, memo, useEffect, useId, useState } from 'react';
import { View, type ViewStyle } from 'react-native';
import Animated, {
  ReduceMotion,
  useAnimatedProps,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import Svg, { ClipPath, Defs, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import { BOARD_DIAGRAMS } from '@/lib/boards/generated/diagrams';
import type { HoldDiagram } from '@/lib/boards/types';
import { EASE_OUT } from '@/lib/motion';
import { useAppTheme } from '@/lib/use-theme';

type Props = {
  board: string;
  /** Holds drawn solid; the rest are shaded 3D contours. */
  active?: readonly string[];
  /** Ink colour; the theme's text colour by default. */
  color?: string;
  /** Hairline width in points at the rendered size. */
  strokeWidth?: number;
  /** Opacity of the hairlines (design `base_alpha`, 0x38 by default). */
  lineOpacity?: number;
  /** Opacity of the board's tint (design `fill_alpha`, 0x10 by default). */
  fillOpacity?: number;
  /** A plate under the tint, so the board hides what is behind it. */
  plate?: string;
  /** How much of what is behind the plate it hides (1, fully, by default). */
  plateOpacity?: number;
  /** Fixed width in points; without it the diagram fills its container's width. */
  width?: number;
  style?: ViewStyle;
  accessibilityLabel?: string;
  /** Keep every hold mounted and fade fills on a grip change (the timer), so nothing flashes. */
  animated?: boolean;
};

const AnimatedPath = Animated.createAnimatedComponent(Path);

/** How long a hold takes to fill or empty when the grip changes. */
const GRIP_FADE_MS = 250;

/** Perceived luminance check on hex colours so highlights & shadows adapt to light/dark ink. */
function isLightInk(hex: string): boolean {
  const clean = hex.replace('#', '');
  if (clean.length !== 6 && clean.length !== 3) return false;
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return 0.299 * r + 0.587 * g + 0.114 * b > 155;
}

/** One hold whose fill fades in and out with `on`. */
function FadingHold({ d, on, ink }: { d: string; on: boolean; ink: string }) {
  const shown = useSharedValue(on ? 1 : 0);
  useEffect(() => {
    shown.set(
      withTiming(on ? 1 : 0, {
        duration: GRIP_FADE_MS,
        easing: EASE_OUT,
        reduceMotion: ReduceMotion.Never,
      })
    );
  }, [on, shown]);
  const fill = useAnimatedProps(() => ({ fillOpacity: shown.get() }));
  return <AnimatedPath d={d} fill={ink} animatedProps={fill} />;
}

/** Picks the SVG gradient id that gives each hold type its 3D surface shading. */
function holdFillRef(hold: HoldDiagram, ids: Record<string, string>): string {
  if (hold.top && hold.kind === 'jug') return `url(#${ids.jug})`;
  if (hold.top && hold.kind === 'sloper') {
    if (hold.round) return `url(#${ids.sloperRound})`;
    const angle = hold.angle ?? 25;
    if (angle >= 40) return `url(#${ids.sloperSteep})`;
    if (angle >= 30) return `url(#${ids.sloperMid})`;
    return `url(#${ids.sloperGentle})`;
  }
  const deep = hold.kind === 'jug' || hold.kind === 'mono' || (hold.depth ?? 0) >= 34;
  return `url(#${deep ? ids.cavityDeep : ids.cavityShallow})`;
}

/**
 * A hangboard as a 3D-shaded architectural diagram (scripts/gen-board-diagrams.mjs):
 * - Real board silhouette with stepped top shoulders and curved lower-tier depth shading.
 * - Top jugs carry deep curved inner bucket scoops, thick rounded top-lit crests, and lips.
 * - Top slopers carry angle-graded bevel shading (20° -> 35° -> 45°), side facets, and
 *   front rollover lips (with domed arcs on round slopers).
 * - Pockets, monos and edges carry subtle inner top-wall cavity shading.
 * Derived 100% from `ink` so it reads cleanly in light mode, dark mode, and on timer grounds.
 */
export const HangboardDiagram = memo(function HangboardDiagram({
  board,
  active = [],
  color,
  strokeWidth = 1.4,
  lineOpacity = 0x38 / 255,
  fillOpacity = 0x10 / 255,
  plate,
  plateOpacity = 1,
  width: fixed,
  style,
  accessibilityLabel,
  animated,
}: Props) {
  const { theme } = useAppTheme();
  const [measured, setMeasured] = useState(0);
  const uid = useId().replace(/:/g, '');
  const diagram = BOARD_DIAGRAMS[board];
  if (!diagram) return null;
  const width = fixed ?? measured;
  const height = (width * diagram.height) / diagram.width;
  const ink = color ?? theme.text;
  const lightInk = isLightInk(ink);
  // On light surfaces, dark ink casts shadows and white catches top light.
  // On dark surfaces, black carves recessed depth and light ink catches top edges.
  const shadow = lightInk ? '#000000' : ink;
  const highlight = lightInk ? ink : '#FFFFFF';
  // Strokes are set in board millimetres, so scale the point width back.
  const k = width ? width / diagram.width : 1;
  const sw = strokeWidth / k;
  const compact = width > 0 && width < 115;
  const on = new Set(active);

  const ids = {
    clip: `hb-clip-${uid}`,
    slab: `hb-slab-${uid}`,
    lower: `hb-lower-${uid}`,
    jug: `hb-jug-${uid}`,
    sloperGentle: `hb-sg-${uid}`,
    sloperMid: `hb-sm-${uid}`,
    sloperSteep: `hb-ss-${uid}`,
    sloperRound: `hb-sr-${uid}`,
    cavityDeep: `hb-cd-${uid}`,
    cavityShallow: `hb-cs-${uid}`,
  };

  // Scale shading opacity gently with the caller's tint so timer overlays stay translucent.
  const shadeScale = Math.min(1.2, Math.max(0.7, fillOpacity / (0x10 / 255)));
  const sOp = (base: number) => Math.min(0.65, base * shadeScale * (lightInk ? 1.55 : 1));
  const hOp = (base: number) => Math.min(0.85, base * (lightInk ? 0.38 : 1));

  const renderBaseHold = (hold: HoldDiagram) => (
    <G>
      <Path
        d={hold.d}
        fill={holdFillRef(hold, ids)}
        stroke={ink}
        strokeOpacity={hold.top ? Math.min(0.55, lineOpacity * 1.15) : lineOpacity}
        strokeWidth={sw * (hold.top ? 0.85 : 0.8)}
        strokeLinejoin="round"
      />
      {hold.facet ? (
        <Path d={hold.facet} fill={shadow} fillOpacity={sOp(0.14)} stroke="none" />
      ) : null}
      {hold.scoop ? (
        <Path
          d={hold.scoop}
          fill="none"
          stroke={shadow}
          strokeOpacity={sOp(0.28)}
          strokeWidth={compact ? sw * 2 : sw * 2.7}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : null}
      {!compact && hold.crest ? (
        <Path
          d={hold.crest}
          fill="none"
          stroke={highlight}
          strokeOpacity={hOp(hold.kind === 'jug' ? 0.64 : 0.52)}
          strokeWidth={hold.kind === 'jug' ? sw * 1.75 : sw * 1.25}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : null}
      {hold.lip ? (
        <Path
          d={hold.lip}
          fill="none"
          stroke={shadow}
          strokeOpacity={sOp(hold.kind === 'sloper' ? 0.3 : 0.2)}
          strokeWidth={compact ? sw * 1.05 : sw * 1.4}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : null}
    </G>
  );

  return (
    <View
      style={[
        fixed ? { width: fixed } : { alignSelf: 'stretch' },
        { height: height || undefined },
        style,
      ]}
      onLayout={fixed ? undefined : (e) => setMeasured(e.nativeEvent.layout.width)}
      accessible={!!accessibilityLabel}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole={accessibilityLabel ? 'image' : undefined}>
      {width ? (
        <Svg
          width={width}
          height={height}
          viewBox={`${-sw} ${-sw} ${diagram.width + 2 * sw} ${diagram.height + 2 * sw}`}>
          <Defs>
            <ClipPath id={ids.clip}>
              <Path d={diagram.plate} />
            </ClipPath>
            {/* Top-lit slab body gradient */}
            <LinearGradient id={ids.slab} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={ink} stopOpacity={Math.max(0.02, fillOpacity * 0.55)} />
              <Stop offset="0.35" stopColor={ink} stopOpacity={fillOpacity} />
              <Stop offset="1" stopColor={shadow} stopOpacity={sOp(0.11)} />
            </LinearGradient>
            {/* Stepped lower-tier cast shadow */}
            <LinearGradient id={ids.lower} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={shadow} stopOpacity={sOp(0.2)} />
              <Stop offset="0.28" stopColor={shadow} stopOpacity={sOp(0.09)} />
              <Stop offset="1" stopColor={shadow} stopOpacity={sOp(0.04)} />
            </LinearGradient>
            {/* Top jug concave scoop -> rounded outer rim */}
            <LinearGradient id={ids.jug} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={highlight} stopOpacity={hOp(0.32)} />
              <Stop offset="0.45" stopColor={shadow} stopOpacity={sOp(0.08)} />
              <Stop offset="1" stopColor={shadow} stopOpacity={sOp(0.22)} />
            </LinearGradient>
            {/* Sloper gradients scaled by steepness (20° gentle -> 35° mid -> 45° steep) */}
            <LinearGradient id={ids.sloperGentle} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={highlight} stopOpacity={hOp(0.32)} />
              <Stop offset="0.58" stopColor={shadow} stopOpacity={sOp(0.06)} />
              <Stop offset="1" stopColor={shadow} stopOpacity={sOp(0.18)} />
            </LinearGradient>
            <LinearGradient id={ids.sloperMid} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={highlight} stopOpacity={hOp(0.18)} />
              <Stop offset="0.38" stopColor={shadow} stopOpacity={sOp(0.15)} />
              <Stop offset="1" stopColor={shadow} stopOpacity={sOp(0.32)} />
            </LinearGradient>
            <LinearGradient id={ids.sloperSteep} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={shadow} stopOpacity={sOp(0.1)} />
              <Stop offset="0.42" stopColor={shadow} stopOpacity={sOp(0.22)} />
              <Stop offset="1" stopColor={shadow} stopOpacity={sOp(0.4)} />
            </LinearGradient>
            {/* Domed round sloper: bright crown center rolling to darker upper/lower edges */}
            <LinearGradient id={ids.sloperRound} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={shadow} stopOpacity={sOp(0.12)} />
              <Stop offset="0.34" stopColor={highlight} stopOpacity={hOp(0.38)} />
              <Stop offset="0.72" stopColor={shadow} stopOpacity={sOp(0.14)} />
              <Stop offset="1" stopColor={shadow} stopOpacity={sOp(0.3)} />
            </LinearGradient>
            {/* Recessed pocket / edge inner ceiling shadow */}
            <LinearGradient id={ids.cavityDeep} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={shadow} stopOpacity={sOp(0.24)} />
              <Stop offset="0.55" stopColor={shadow} stopOpacity={sOp(0.09)} />
              <Stop offset="1" stopColor={highlight} stopOpacity={hOp(0.18)} />
            </LinearGradient>
            <LinearGradient id={ids.cavityShallow} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={shadow} stopOpacity={sOp(0.15)} />
              <Stop offset="0.6" stopColor={shadow} stopOpacity={sOp(0.05)} />
              <Stop offset="1" stopColor={highlight} stopOpacity={hOp(0.2)} />
            </LinearGradient>
          </Defs>

          {plate ? <Path d={diagram.plate} fill={plate} fillOpacity={plateOpacity} /> : null}
          <Path d={diagram.plate} fill={`url(#${ids.slab})`} />

          {/* Recessed lower tier (clipped to board silhouette so rounded corners stay crisp) */}
          {diagram.lowerFace ? (
            <G clipPath={`url(#${ids.clip})`}>
              <Path d={diagram.lowerFace} fill={`url(#${ids.lower})`} />
              {diagram.ledgePath ? (
                <>
                  {!compact ? (
                    <Path
                      d={diagram.ledgePath}
                      fill="none"
                      stroke={highlight}
                      strokeOpacity={hOp(0.55)}
                      strokeWidth={sw * 1.5}
                      strokeLinecap="round"
                      translateY={-sw * 0.7}
                    />
                  ) : null}
                  <Path
                    d={diagram.ledgePath}
                    fill="none"
                    stroke={ink}
                    strokeOpacity={Math.min(0.45, lineOpacity * 1.1)}
                    strokeWidth={sw * 0.95}
                    strokeLinecap="round"
                  />
                </>
              ) : null}
            </G>
          ) : diagram.ledge ? (
            <Rect
              x={diagram.ledge.x}
              y={diagram.ledge.y - sw / 2}
              width={diagram.ledge.w}
              height={sw}
              fill={ink}
              fillOpacity={lineOpacity}
            />
          ) : null}

          {/* Outer board silhouette rim */}
          <Path
            d={diagram.plate}
            fill="none"
            stroke={ink}
            strokeOpacity={lineOpacity}
            strokeWidth={sw}
            strokeLinejoin="round"
          />

          {/* Holds: base 3D contour + active highlight */}
          {diagram.holds.map((hold) => {
            const activeAccent =
              !compact && on.has(hold.id) ? (
                <>
                  {hold.crest ? (
                    <Path
                      d={hold.crest}
                      fill="none"
                      stroke={lightInk ? '#000000' : '#FFFFFF'}
                      strokeOpacity={0.26}
                      strokeWidth={hold.kind === 'jug' ? sw * 1.5 : sw * 1.1}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  ) : null}
                  {hold.lip && hold.kind === 'sloper' ? (
                    <Path
                      d={hold.lip}
                      fill="none"
                      stroke={lightInk ? '#000000' : '#FFFFFF'}
                      strokeOpacity={0.18}
                      strokeWidth={sw}
                      strokeLinecap="round"
                    />
                  ) : null}
                </>
              ) : null;

            return animated ? (
              <Fragment key={hold.id}>
                {renderBaseHold(hold)}
                <FadingHold d={hold.d} on={on.has(hold.id)} ink={ink} />
                {activeAccent}
              </Fragment>
            ) : on.has(hold.id) ? (
              <G key={hold.id}>
                <Path d={hold.d} fill={ink} />
                {activeAccent}
              </G>
            ) : (
              <Fragment key={hold.id}>{renderBaseHold(hold)}</Fragment>
            );
          })}
        </Svg>
      ) : null}
    </View>
  );
});

import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { Image, View, type GestureResponderEvent } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedProps,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, G, Line, Path, Rect, Text as SvgText } from 'react-native-svg';

import { Text } from '@/components/ui/text';
import { COLUMNS, getHoldSet } from '@/lib/moonboard/boards';
import { BOARD_IMAGES } from '@/lib/moonboard/generated/board-images';
import { holdName, parseHold } from '@/lib/moonboard/grid';
import {
  SHAPE_LABEL,
  holdAt,
  holdsForLayout,
  type BoardHold,
  type HoldShape,
} from '@/lib/moonboard/hold-map';
import { describeHolds } from '@/lib/moonboard/names';
import { ROLES, type LayoutId, type ProblemHolds, type Role } from '@/lib/moonboard/types';
import { nunito } from '@/lib/fonts';
import { EASE_OUT, REDUCED_FADE } from '@/lib/motion';
import { PALETTE, WALL } from '@/lib/theme';
import { useAppTheme } from '@/lib/use-theme';
import { cn } from '@/lib/utils';

/** How wide the full board is drawn on a screen of this width: 252 pt on a phone, never huge. */
export const boardWidthFor = (screenWidth: number) => Math.min(screenWidth - 138, 340);

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
/** A lit hold's halo: the LED colour at 34 %. */
const HALO = 0.34;

/** Real physical PU resin & birch plywood palettes for MoonBoard hold sets. */
type Material = {
  body: string;
  lip: string;
  shadow: string;
  stroke: string;
  bolt: string;
  grain?: string;
};

const MATERIAL: Record<ReturnType<typeof getHoldSet>['swatch'], Material> = {
  yellow: {
    body: '#E8B820',
    lip: '#FCE47A',
    shadow: '#9B720A',
    stroke: '#876207',
    bolt: '#5E4305',
  },
  white: {
    body: '#F8F6F1',
    lip: '#FFFFFF',
    shadow: '#C9C2B5',
    stroke: '#A39B8D',
    bolt: '#7A7265',
  },
  black: {
    body: '#2A3040',
    lip: '#5B657F',
    shadow: '#11141D',
    stroke: '#161A25',
    bolt: '#080A0F',
  },
  red: {
    body: '#CF3A34',
    lip: '#F0746E',
    shadow: '#851D19',
    stroke: '#731814',
    bolt: '#4B0E0C',
  },
  wood: {
    body: '#D6A570',
    lip: '#EECD9F',
    shadow: '#98693A',
    stroke: '#865A2E',
    bolt: '#5C3C1C',
    grain: '#BD8B56',
  },
};

/** Subtle warm plywood panel tones so White Set A and Black Set B holds both read cleanly. */
const BOARD_PANEL = {
  light: {
    bg: '#ECE4D6',
    grid: '#3C3022',
    gridOpacity: 0.08,
    tnut: '#3C3022',
    tnutOpacity: 0.16,
  },
  dark: {
    bg: '#1A1F2B',
    grid: '#E8EBF5',
    gridOpacity: 0.06,
    tnut: '#E8EBF5',
    tnutOpacity: 0.16,
  },
};

/**
 * Six sculpted climbing-hold silhouettes in normalized [-10, +10] space with the primary catching
 * surface facing North (up, y < 0). Rotating by compass `angle` turns the grip naturally.
 */
type HoldSpec = {
  body: string;
  lip: string;
  depth?: string;
  cavity?: string;
  bolt: [number, number, number];
};

const HOLD_SHAPES: Record<HoldShape, HoldSpec> = {
  crimp: {
    body: 'M -8.6 -2.2 C -7.6 -4.6 -3.8 -5.2 0.2 -5.0 C 4.2 -4.8 7.8 -4.0 8.6 -1.8 C 9.2 0.4 7.0 3.4 4.4 4.4 C 1.4 5.5 -3.6 5.4 -6.4 3.8 C -8.6 2.5 -9.4 -0.1 -8.6 -2.2 Z',
    lip: 'M -6.8 -3.3 Q 0 -4.4 6.8 -2.9',
    depth: 'M -6.4 2.4 Q 0 4.6 6.0 2.5',
    bolt: [0.6, 0.7, 1.45],
  },
  pinch: {
    body: 'M -5.2 -6.8 C -2.6 -8.6 2.6 -8.4 5.0 -6.2 C 6.8 -4.2 6.8 1.6 5.5 5.2 C 4.2 8.2 1.2 8.8 -1.8 8.3 C -4.6 7.8 -6.4 5.4 -6.5 1.6 C -6.6 -2.0 -7.0 -5.0 -5.2 -6.8 Z',
    lip: 'M -4.2 -4.6 Q -5.1 0.6 -3.8 5.0 M 4.0 -4.2 Q 4.8 0.6 3.5 4.8',
    depth: 'M -3.2 6.4 Q 0 7.8 3.2 6.0',
    bolt: [0, 1.2, 1.45],
  },
  pocket: {
    body: 'M -6.8 -3.6 C -5.2 -6.8 1.2 -7.5 5.4 -5.4 C 8.3 -3.6 8.8 1.4 6.6 4.6 C 4.2 7.5 -2.2 7.8 -5.8 5.4 C -8.3 3.4 -8.4 -0.8 -6.8 -3.6 Z',
    cavity: 'M -4.4 -1.6 Q 0 -4.0 4.4 -1.6 Q 4.0 1.0 0 1.4 Q -4.0 1.0 -4.4 -1.6 Z',
    lip: 'M -4.2 1.1 Q 0 2.4 4.2 1.1',
    bolt: [0.3, 4.1, 1.25],
  },
  sloper: {
    body: 'M -8.4 -1.4 C -7.8 -6.2 -3.2 -8.0 1.4 -7.6 C 6.2 -7.2 9.0 -3.8 8.6 1.2 C 8.2 5.8 4.2 7.8 -0.8 7.6 C -5.8 7.4 -9.0 3.8 -8.4 -1.4 Z',
    lip: 'M -5.4 -4.5 Q 0.4 -6.8 5.6 -3.8',
    depth: 'M -6.8 3.2 Q 0 6.8 6.6 3.0',
    bolt: [0, 2.2, 1.45],
  },
  jug: {
    body: 'M -9.0 -2.4 C -8.2 -6.2 -3.8 -7.4 0.6 -7.2 C 5.4 -7.0 8.8 -5.0 9.2 -1.4 C 9.4 2.4 7.0 6.2 2.4 7.0 C -2.6 7.8 -7.6 6.0 -8.8 2.4 C -9.4 0.6 -9.4 -0.8 -9.0 -2.4 Z',
    cavity: 'M -6.4 -4.2 Q 0 -1.2 6.4 -4.0 Q 5.6 -5.8 0 -6.0 Q -5.6 -5.8 -6.4 -4.2 Z',
    lip: 'M -6.6 -1.6 Q 0 0.4 6.6 -1.6',
    depth: 'M -6.4 4.2 Q 0 6.4 6.4 4.0',
    bolt: [0, 3.2, 1.45],
  },
  edge: {
    body: 'M -8.6 -3.8 Q -8.6 -6.2 -5.8 -6.2 L 5.8 -6.2 Q 8.6 -6.2 8.6 -3.8 L 8.2 3.8 Q 8.0 6.2 5.2 6.2 L -5.2 6.2 Q -8.0 6.2 -8.2 3.8 Z',
    lip: 'M -6.8 -4.7 L 6.8 -4.7',
    depth: 'M -6.8 4.4 L 6.8 4.4',
    bolt: [0, 1.3, 1.45],
  },
};

/** One 3D-shaded climbing hold placed at `(x, y)` with its real material, shape and orientation. */
function HoldGlyph({
  hold,
  x,
  y,
  scale,
  opacity = 1,
}: {
  hold: BoardHold;
  x: number;
  y: number;
  scale: number;
  opacity?: number;
}) {
  const swatch = getHoldSet(hold.set).swatch;
  const mat = MATERIAL[swatch];
  const spec = HOLD_SHAPES[hold.shape];
  const [bx, by, br] = spec.bolt;
  return (
    <G opacity={opacity}>
      {/* Contact shadow stays cast down-right in wall space, independent of hold rotation. */}
      <G
        transform={`translate(${(x + scale * 0.9).toFixed(2)}, ${(y + scale * 1.4).toFixed(2)}) rotate(${hold.angle}) scale(${scale.toFixed(3)})`}>
        <Path d={spec.body} fill={PALETTE.nightDeep} fillOpacity={0.28} />
      </G>
      <G
        transform={`translate(${x.toFixed(2)}, ${y.toFixed(2)}) rotate(${hold.angle}) scale(${scale.toFixed(3)})`}>
        <Path d={spec.body} fill={mat.body} stroke={mat.stroke} strokeWidth={0.95} />
        {mat.grain ? (
          <Line
            x1={-7.0}
            y1={-0.6}
            x2={7.0}
            y2={-0.6}
            stroke={mat.grain}
            strokeWidth={0.9}
            strokeOpacity={0.65}
          />
        ) : null}
        {spec.cavity ? <Path d={spec.cavity} fill={mat.shadow} fillOpacity={0.85} /> : null}
        {spec.depth ? (
          <Path
            d={spec.depth}
            fill="none"
            stroke={mat.shadow}
            strokeWidth={1.6}
            strokeLinecap="round"
            strokeOpacity={0.75}
          />
        ) : null}
        <Path
          d={spec.lip}
          fill="none"
          stroke={mat.lip}
          strokeWidth={1.55}
          strokeLinecap="round"
          strokeOpacity={0.92}
        />
        <Circle cx={bx} cy={by} r={br} fill={mat.bolt} fillOpacity={0.72} />
      </G>
    </G>
  );
}

/** The halo of a lit hold. It fades in when the lights come on, one hold after another. */
function Halo({
  cx,
  cy,
  r,
  color,
  order,
}: {
  cx: number;
  cy: number;
  r: number;
  color: string;
  order: number;
}) {
  const reducedMotion = useReducedMotion();
  const opacity = useSharedValue(0);
  useEffect(() => {
    opacity.set(
      withDelay(
        reducedMotion ? 0 : order * 20,
        withTiming(HALO, reducedMotion ? REDUCED_FADE : { duration: 160, easing: EASE_OUT })
      )
    );
  }, [opacity, order, reducedMotion]);
  const animatedProps = useAnimatedProps(() => ({ opacity: opacity.get() }));
  return <AnimatedCircle cx={cx} cy={cy} r={r} fill={color} animatedProps={animatedProps} />;
}

type MoonBoardProps = {
  width: number;
  rows: number;
  /** Which physical MoonBoard layout to draw; defaults to 'mini2020' for 12 rows, '2019' for 18. */
  layout?: LayoutId;
  /** Hold sets bolted on the climber's wall; sets absent here are dimmed. */
  holdSets?: number[];
  holds?: ProblemHolds;
  /** The lights are showing these holds: draw their halos. */
  lit?: boolean;
  /** Column letters and row numbers round the edge. */
  labels?: boolean;
  /** Corner radius of the board's card. */
  radius?: number;
  /** Tapping a position, while setting a problem. */
  onHoldPress?: (hold: string) => void;
  /** Tapping a hold while browsing a problem to inspect its hold set, shape and orientation. */
  onHoldInspect?: (hold: BoardHold | null) => void;
  /** Coordinate currently highlighted for inspection. */
  inspectedCoord?: string | null;
  /** The colour of the role being placed, for the loupe. */
  loupeColor?: string;
};

/**
 * The MoonBoard wall: renders each layout's real hold placements with 3D-shaded vector holds
 * (colour-coded by hold set, shaped by grip family, rotated to bolt orientation) — or an
 * optional locally-imported board photograph when present — with the problem's start, hand and
 * finish LED rings drawn cleanly around the holds so every grip stays visible.
 */
export const MoonBoard = memo(function MoonBoard({
  width,
  rows,
  layout: layoutProp,
  holdSets,
  holds,
  lit = false,
  labels = true,
  radius = 24,
  onHoldPress,
  onHoldInspect,
  inspectedCoord,
  loupeColor = WALL.hold,
}: MoonBoardProps) {
  const { theme, dark } = useAppTheme();
  const layout: LayoutId = layoutProp ?? (rows === 12 ? 'mini2020' : '2019');
  const photo = BOARD_IMAGES[layout];
  const panel = dark ? BOARD_PANEL.dark : BOARD_PANEL.light;

  const [touch, setTouchState] = useState<{ col: number; row: number } | null>(null);
  // The release can arrive before React has re-rendered with the grant, so the hold under the
  // finger is also kept in a ref that the handlers read.
  const touchRef = useRef<{ col: number; row: number } | null>(null);
  const setTouch = (next: { col: number; row: number } | null) => {
    touchRef.current = next;
    setTouchState(next);
  };
  const pad = labels ? 22 : 10;
  const cell = (width - pad - 10) / COLUMNS.length;
  const height = pad + rows * cell + 10;
  const ox = pad;
  const oy = pad - 4;
  const cx = (col: number) => ox + (col + 0.5) * cell;
  const cy = (row: number) => oy + (rows - row - 0.5) * cell;

  const chosen = useMemo(() => {
    const map = new Map<string, Role>();
    for (const role of ROLES) {
      for (const hold of holds?.[role] ?? []) map.set(hold.trim().toUpperCase(), role);
    }
    return map;
  }, [holds]);

  // The lights come on from the start of the problem to its finish.
  const order = useMemo(() => {
    const byHeight = [...chosen.keys()].sort(
      (a, b) => (parseHold(a, rows)?.row ?? 0) - (parseHold(b, rows)?.row ?? 0)
    );
    return new Map(byHeight.map((hold, index) => [hold, index]));
  }, [chosen, rows]);

  const layoutHolds = useMemo(() => holdsForLayout(layout), [layout]);
  const ownedSets = useMemo(() => (holdSets ? new Set(holdSets) : null), [holdSets]);

  // Subtle plywood grid lines & empty T-nut holes (skipped when using a local board photo).
  const { gridPath, tnutsPath } = useMemo(() => {
    if (photo) return { gridPath: '', tnutsPath: '' };
    const lines: string[] = [];
    const gw = COLUMNS.length * cell;
    const gh = rows * cell;
    for (let c = 1; c < COLUMNS.length; c += 1) {
      const x = (ox + c * cell).toFixed(2);
      lines.push(`M${x} ${oy.toFixed(2)}V${(oy + gh).toFixed(2)}`);
    }
    for (let r = 1; r < rows; r += 1) {
      const y = (oy + r * cell).toFixed(2);
      lines.push(`M${ox.toFixed(2)} ${y}H${(ox + gw).toFixed(2)}`);
    }
    const occupied = new Set(layoutHolds.map((h) => h.coord));
    const nr = Math.max(0.9, cell * 0.065);
    const tnuts: string[] = [];
    for (let row = 0; row < rows; row += 1) {
      for (let col = 0; col < COLUMNS.length; col += 1) {
        const coord = holdName({ col, row });
        if (occupied.has(coord)) continue;
        const x = ox + (col + 0.5) * cell;
        const y = oy + (rows - row - 0.5) * cell;
        tnuts.push(
          `M${(x - nr).toFixed(2)} ${y.toFixed(2)}a${nr.toFixed(2)} ${nr.toFixed(2)} 0 1 0 ${(2 * nr).toFixed(2)} 0a${nr.toFixed(2)} ${nr.toFixed(2)} 0 1 0 ${(-2 * nr).toFixed(2)} 0Z`
        );
      }
    }
    return { gridPath: lines.join(''), tnutsPath: tnuts.join('') };
  }, [photo, rows, cell, ox, oy, layoutHolds]);

  const cellAtPoint = (x: number, y: number) => {
    const col = Math.floor((x - ox) / cell);
    const row = rows - 1 - Math.floor((y - oy) / cell);
    return col >= 0 && col < COLUMNS.length && row >= 0 && row < rows ? { col, row } : null;
  };

  /** The grid position under a touch, or null off the grid. */
  const at = (event: GestureResponderEvent) => {
    // A click on web carries offsets instead of the touch location. Both are relative to
    // this view only because the drawing inside ignores touches (`pointerEvents="none"`).
    const point = event.nativeEvent as typeof event.nativeEvent & {
      offsetX?: number;
      offsetY?: number;
    };
    const x = point.locationX ?? point.offsetX ?? -1;
    const y = point.locationY ?? point.offsetY ?? -1;
    return cellAtPoint(x, y);
  };

  const inspectTap = Gesture.Tap()
    .enabled(!!onHoldInspect && !onHoldPress)
    .maxDistance(10)
    .runOnJS(true)
    .onEnd((event) => {
      if (!onHoldInspect) return;
      const cellPos = cellAtPoint(event.x, event.y);
      if (!cellPos) return onHoldInspect(null);
      const coord = holdName(cellPos);
      onHoldInspect(holdAt(layout, coord) ?? null);
    });

  const ring = cell * 0.94;
  const baseScale = cell / 24.5;
  const hasProblem = chosen.size > 0;
  const innerRadius = Math.max(8, radius - 10);

  const board = (
    <View pointerEvents="none" style={{ width, height }}>
      {photo ? (
        <Image
          source={photo}
          resizeMode="cover"
          style={{
            position: 'absolute',
            left: ox,
            top: oy,
            width: COLUMNS.length * cell,
            height: rows * cell,
            borderRadius: innerRadius,
          }}
        />
      ) : null}
      <Svg width={width} height={height}>
        {labels
          ? [...COLUMNS].map((letter, col) => (
              <SvgText
                key={letter}
                x={cx(col)}
                y={15}
                fontSize={10}
                fontFamily={nunito(700)}
                fill={theme.muted}
                textAnchor="middle">
                {letter}
              </SvgText>
            ))
          : null}
        {labels
          ? Array.from({ length: rows }, (_, row) => (
              <SvgText
                key={row}
                x={pad / 2}
                y={cy(row) + 3.5}
                fontSize={10}
                fontFamily={nunito(700)}
                fill={theme.muted}
                textAnchor="middle">
                {row + 1}
              </SvgText>
            ))
          : null}

        {!photo ? (
          <>
            <Rect
              x={ox}
              y={oy}
              width={COLUMNS.length * cell}
              height={rows * cell}
              rx={innerRadius}
              fill={panel.bg}
            />
            <Path
              d={gridPath}
              stroke={panel.grid}
              strokeOpacity={panel.gridOpacity}
              strokeWidth={0.75}
            />
            <Path d={tnutsPath} fill={panel.tnut} fillOpacity={panel.tnutOpacity} />
            {/* Non-problem holds sit slightly quieter so the active problem pops off the wall. */}
            {layoutHolds.map((h) => {
              if (chosen.has(h.coord)) return null;
              const owned = !ownedSets || ownedSets.has(h.set);
              const opacity = !owned ? 0.16 : hasProblem ? 0.72 : 1;
              return (
                <HoldGlyph
                  key={h.coord}
                  hold={h}
                  x={cx(h.col)}
                  y={cy(h.row)}
                  scale={baseScale}
                  opacity={opacity}
                />
              );
            })}
          </>
        ) : null}

        {/* Lit LED halos glow softly behind the active problem holds and rings. */}
        {lit
          ? [...chosen].map(([hold, role]) => {
              const pos = parseHold(hold, rows);
              if (!pos) return null;
              return (
                <Halo
                  key={`halo-${hold}`}
                  cx={cx(pos.col)}
                  cy={cy(pos.row)}
                  r={ring * 0.74}
                  color={WALL[role]}
                  order={order.get(hold) ?? 0}
                />
              );
            })
          : null}

        {/* Problem holds stay 100% visible inside their Start / Hold / Finish LED rings. */}
        {[...chosen].map(([hold, role]) => {
          const pos = parseHold(hold, rows);
          if (!pos) return null;
          const color = WALL[role];
          const x = cx(pos.col);
          const y = cy(pos.row);
          const physical = !photo ? holdAt(layout, hold) : undefined;
          const r = ring / 2;
          return (
            <G key={hold}>
              <Circle
                cx={x}
                cy={y}
                r={r}
                fill={color}
                fillOpacity={photo ? 0.14 : 0.11}
                stroke={color}
                strokeWidth={role === 'hold' ? 2.1 : 2.5}
              />
              {physical ? (
                <HoldGlyph hold={physical} x={x} y={y} scale={baseScale * 1.04} opacity={1} />
              ) : null}
              {/* Start gets a crisp green pip on the rim so colour is never the only signal. */}
              {role === 'start' ? (
                <Circle
                  cx={x + r * 0.72}
                  cy={y + r * 0.72}
                  r={Math.max(2.3, ring * 0.13)}
                  fill={color}
                  stroke={panel.bg}
                  strokeWidth={1.1}
                />
              ) : null}
              {role === 'finish' ? (
                <Circle cx={x} cy={y} r={r + 2.8} fill="none" stroke={color} strokeWidth={1.3} />
              ) : null}
            </G>
          );
        })}

        {/* Optional subtle focus ring when a climber taps a hold to inspect its type. */}
        {inspectedCoord
          ? (() => {
              const pos = parseHold(inspectedCoord, rows);
              if (!pos) return null;
              return (
                <Circle
                  cx={cx(pos.col)}
                  cy={cy(pos.row)}
                  r={ring / 2 + 4.5}
                  fill="none"
                  stroke={theme.text}
                  strokeWidth={1.6}
                  strokeDasharray="3 2.5"
                />
              );
            })()
          : null}
      </Svg>
    </View>
  );

  const frame = 'self-center overflow-hidden border border-line bg-surface';
  const style = { width, height, borderRadius: radius };
  if (!onHoldPress) {
    const view = (
      <View
        className={frame}
        style={style}
        accessible
        accessibilityRole="image"
        accessibilityLabel={`MoonBoard. ${describeHolds({ start: holds?.start ?? [], hold: holds?.hold ?? [], finish: holds?.finish ?? [] })}`}>
        {board}
      </View>
    );
    return onHoldInspect ? <GestureDetector gesture={inspectTap}>{view}</GestureDetector> : view;
  }

  // Holds are about 24 pt apart, under a finger: while it is down a loupe above it shows the
  // actual sculpted hold enlarged and named, and the hold is set when the finger lifts.
  const loupe = touch
    ? (() => {
        const x = cx(touch.col);
        const y = cy(touch.row);
        if (y >= 140) return { left: x - 56, top: y - 156, stem: true };
        return {
          left: x < width / 2 ? x + 36 : x - 148,
          top: Math.max(0, y - 56),
          stem: false,
        };
      })()
    : null;
  const touchedCoord = touch ? holdName(touch) : null;
  const touchedHold = touchedCoord ? holdAt(layout, touchedCoord) : undefined;

  return (
    <View className="self-center" style={{ width, height }}>
      <View
        accessible
        accessibilityLabel={`Board. ${describeHolds({ start: holds?.start ?? [], hold: holds?.hold ?? [], finish: holds?.finish ?? [] })} Tap a hold to add or remove it, or type one below.`}
        className={frame}
        style={style}
        onStartShouldSetResponder={() => true}
        onMoveShouldSetResponder={() => true}
        onResponderGrant={(event) => setTouch(at(event))}
        onResponderMove={(event) => {
          const next = at(event);
          const now = touchRef.current;
          if (next?.col !== now?.col || next?.row !== now?.row) setTouch(next);
        }}
        onResponderRelease={() => {
          const last = touchRef.current;
          setTouch(null);
          if (last) onHoldPress(holdName(last));
        }}
        onResponderTerminationRequest={() => false}
        onResponderTerminate={() => setTouch(null)}>
        {board}
      </View>
      {loupe && touch && touchedCoord ? (
        <View
          pointerEvents="none"
          className="absolute items-center"
          style={{ left: loupe.left, top: loupe.top, width: 112 }}>
          <View
            className="size-[112px] items-center justify-center rounded-full border-2 border-text"
            style={{
              backgroundColor: panel.bg,
              shadowColor: PALETTE.nightDeep,
              shadowOpacity: 0.25,
              shadowRadius: 12,
              shadowOffset: { width: 0, height: 10 },
              elevation: 10,
            }}>
            <Svg width={66} height={66}>
              <Circle
                cx={33}
                cy={33}
                r={28}
                fill={loupeColor}
                fillOpacity={0.14}
                stroke={loupeColor}
                strokeWidth={3}
              />
              {touchedHold ? <HoldGlyph hold={touchedHold} x={33} y={33} scale={2.15} /> : null}
            </Svg>
            <Text className="type-caption -mt-1 text-xs">
              {touchedHold ? `${touchedCoord} · ${SHAPE_LABEL[touchedHold.shape]}` : touchedCoord}
            </Text>
          </View>
          {loupe.stem ? <View className="h-8 w-0.5 bg-text" /> : null}
        </View>
      ) : null}
    </View>
  );
});

/**
 * The mini MoonBoard, the one problem thumbnail everywhere (design/rivet/app/boards.py
 * `wall_thumb`): a Raised tile with a faint grid, the problem's holds as ink dots, start and
 * finish as small rings in the wall's LED colours. `height` sets the size; it is 0.69 as wide.
 */
export const ProblemThumb = memo(function ProblemThumb({
  holds,
  rows,
  height = 64,
}: {
  holds: ProblemHolds;
  rows: number;
  height?: number;
}) {
  const { theme } = useAppTheme();
  const width = height * 0.69;
  const pad = height * 0.08;
  const cw = (width - 2 * pad) / COLUMNS.length;
  const ch = (height - 2 * pad) / rows;
  const d = Math.max(3.2, Math.min(cw, ch) * 1.05);
  const ring = d + 1.6;
  const stroke = Math.max(1.2, height / 40);
  const at = (hold: string) => {
    const p = parseHold(hold.trim().toUpperCase(), rows);
    return p ? { x: pad + (p.col + 0.5) * cw, y: pad + (rows - p.row - 0.5) * ch } : null;
  };
  const grid: string[] = [];
  for (let c = 1; c < COLUMNS.length; c++) grid.push(`M${pad + c * cw} ${pad}V${height - pad}`);
  for (let r = 1; r < rows; r++) grid.push(`M${pad} ${pad + r * ch}H${width - pad}`);
  return (
    <View
      className="overflow-hidden bg-raised"
      style={{ width, height, borderRadius: Math.min(10, height * 0.16) }}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants">
      <Svg width={width} height={height}>
        <Path d={grid.join('')} stroke={theme.text} strokeOpacity={0.08} strokeWidth={0.5} />
        {holds.hold.map((hold) => {
          const p = at(hold);
          return p ? <Circle key={hold} cx={p.x} cy={p.y} r={d / 2} fill={theme.text} /> : null;
        })}
        {(['start', 'finish'] as const).flatMap((role) =>
          holds[role].map((hold) => {
            const p = at(hold);
            return p ? (
              <Circle
                key={role + hold}
                cx={p.x}
                cy={p.y}
                r={ring / 2}
                fill="none"
                stroke={WALL[role]}
                strokeWidth={stroke}
              />
            ) : null;
          })
        )}
      </Svg>
    </View>
  );
});

/** A role's ring in its LED colour; start carries a rim pip and finish a double ring. */
export function RoleSwatch({
  role,
  size = 15,
  plain,
}: {
  role: Role;
  size?: number;
  /** Just the ring, as on the role picker. */
  plain?: boolean;
}) {
  const r = size / 2;
  const cx = r + 2;
  const cy = r + 2;
  return (
    <Svg width={size + 4} height={size + 4}>
      <Circle
        cx={cx}
        cy={cy}
        r={r - 1.5}
        fill={WALL[role]}
        fillOpacity={0.12}
        stroke={WALL[role]}
        strokeWidth={2}
      />
      {role === 'start' && !plain ? (
        <Circle cx={cx + (r - 1.5) * 0.72} cy={cy + (r - 1.5) * 0.72} r={2.2} fill={WALL[role]} />
      ) : null}
      {role === 'finish' && !plain ? (
        <Circle cx={cx} cy={cy} r={r + 0.8} fill="none" stroke={WALL[role]} strokeWidth={1.1} />
      ) : null}
    </Svg>
  );
}

export const ROLE_LABELS: Record<Role, string> = { start: 'Start', hold: 'Hold', finish: 'Finish' };

/** What the three colours mean; colour is never the only signal. */
export function HoldLegend({ className }: { className?: string }) {
  return (
    <View className={cn('flex-row flex-wrap justify-center gap-x-5 gap-y-1', className)}>
      {ROLES.map((role) => (
        <View key={role} className="flex-row items-center gap-1.5">
          <RoleSwatch role={role} />
          <Text className="type-caption">{ROLE_LABELS[role]}</Text>
        </View>
      ))}
    </View>
  );
}

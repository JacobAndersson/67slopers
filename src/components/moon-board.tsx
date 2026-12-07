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
import Svg, { Circle, G, Line, Path } from 'react-native-svg';

import { Text } from '@/components/ui/text';
import { COLUMNS, getHoldSet, getLayout } from '@/lib/moonboard/boards';
import { BOARD_IMAGES } from '@/lib/moonboard/generated/board-images';
import { holdName, parseHold } from '@/lib/moonboard/grid';
import { BOARD_PANEL, HOLD_MATERIAL, HOLD_SHAPES } from '@/lib/moonboard/hold-artwork';
import { SHAPE_LABEL, holdAt, holdsForLayout, type BoardHold } from '@/lib/moonboard/hold-map';
import { describeHolds } from '@/lib/moonboard/names';
import { ROLES, type LayoutId, type ProblemHolds, type Role } from '@/lib/moonboard/types';
import { WALL_LAYERS } from '@/lib/moonboard/wall-layers';
import { EASE_OUT, REDUCED_FADE } from '@/lib/motion';
import { PALETTE, WALL } from '@/lib/theme';
import { useAppTheme } from '@/lib/use-theme';
import { cn } from '@/lib/utils';

/** How wide the full board is drawn on a screen of this width: 252 pt on a phone, never huge. */
export const boardWidthFor = (screenWidth: number) => Math.min(screenWidth - 138, 340);

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
/** A lit hold's halo: the LED colour at 34 %. */
const HALO = 0.34;

/** Canonical string key for a hold-set list so memoised backdrops stay stable across renders. */
function holdSetsSignature(layout: LayoutId, holdSets?: readonly number[]): string {
  if (!holdSets) return '';
  const all = getLayout(layout).holdSets;
  const owned = new Set(holdSets);
  if (all.every((id) => owned.has(id))) return '';
  return all.filter((id) => owned.has(id)).join(',');
}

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
  const mat = HOLD_MATERIAL[swatch];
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

/**
 * Pre-rendered GPU hold layers for a layout: 1 image when every hold set is owned (the common
 * path), or 1 transparent layer per set when some sets are dimmed.
 */
const HoldLayers = memo(function HoldLayers({
  layout,
  holdSetsKey,
  left,
  top,
  width,
  height,
  ownedOpacity,
  unownedOpacity,
}: {
  layout: LayoutId;
  holdSetsKey: string;
  left: number;
  top: number;
  width: number;
  height: number;
  ownedOpacity: number;
  unownedOpacity: number;
}) {
  const layers = WALL_LAYERS[layout];
  if (!holdSetsKey) {
    return (
      <Image
        source={layers.all}
        resizeMode="stretch"
        fadeDuration={0}
        style={{ position: 'absolute', left, top, width, height, opacity: ownedOpacity }}
      />
    );
  }
  const owned = new Set(holdSetsKey.split(',').map(Number));
  return (
    <>
      {getLayout(layout).holdSets.map((setId) => {
        const src = layers.sets[setId];
        if (!src) return null;
        return (
          <Image
            key={setId}
            source={src}
            resizeMode="stretch"
            fadeDuration={0}
            style={{
              position: 'absolute',
              left,
              top,
              width,
              height,
              opacity: owned.has(setId) ? ownedOpacity : unownedOpacity,
            }}
          />
        );
      })}
    </>
  );
});

/**
 * The static wall underneath a problem: axis labels, plywood panel, grid, empty T-nuts, and the
 * pre-rendered sculpted holds. Independent of the active problem, so swiping or tapping holds
 * never re-renders the wall.
 */
const BoardBackdrop = memo(function BoardBackdrop({
  ox,
  oy,
  cell,
  rows,
  layout,
  holdSetsKey,
  labels,
  dark,
  dimmed,
  photo,
  innerRadius,
}: {
  ox: number;
  oy: number;
  cell: number;
  rows: number;
  layout: LayoutId;
  holdSetsKey: string;
  labels: boolean;
  dark: boolean;
  dimmed: boolean;
  photo?: number;
  innerRadius: number;
}) {
  const panel = dark ? BOARD_PANEL.dark : BOARD_PANEL.light;
  const gw = COLUMNS.length * cell;
  const gh = rows * cell;

  const { gridPath, tnutsPath } = useMemo(() => {
    if (photo) return { gridPath: '', tnutsPath: '' };
    const lines: string[] = [];
    for (let c = 1; c < COLUMNS.length; c += 1) {
      const x = (c * cell).toFixed(2);
      lines.push(`M${x} 0V${gh.toFixed(2)}`);
    }
    for (let r = 1; r < rows; r += 1) {
      const y = (r * cell).toFixed(2);
      lines.push(`M0 ${y}H${gw.toFixed(2)}`);
    }
    const occupied = new Set(holdsForLayout(layout).map((h) => h.coord));
    const nr = Math.max(0.9, cell * 0.065);
    const tnuts: string[] = [];
    for (let row = 0; row < rows; row += 1) {
      for (let col = 0; col < COLUMNS.length; col += 1) {
        const coord = holdName({ col, row });
        if (occupied.has(coord)) continue;
        const x = (col + 0.5) * cell;
        const y = (rows - row - 0.5) * cell;
        tnuts.push(
          `M${(x - nr).toFixed(2)} ${y.toFixed(2)}a${nr.toFixed(2)} ${nr.toFixed(2)} 0 1 0 ${(2 * nr).toFixed(2)} 0a${nr.toFixed(2)} ${nr.toFixed(2)} 0 1 0 ${(-2 * nr).toFixed(2)} 0Z`
        );
      }
    }
    return { gridPath: lines.join(''), tnutsPath: tnuts.join('') };
  }, [photo, rows, cell, gw, gh, layout]);

  return (
    <>
      {labels ? (
        <>
          <View
            style={{
              position: 'absolute',
              left: ox,
              top: 0,
              width: gw,
              height: oy,
              flexDirection: 'row',
              alignItems: 'center',
            }}>
            {[...COLUMNS].map((letter) => (
              <Text
                key={letter}
                allowFontScaling={false}
                className="flex-1 text-center text-[10px] leading-[12px] text-muted font-bold">
                {letter}
              </Text>
            ))}
          </View>
          <View
            style={{
              position: 'absolute',
              left: 0,
              top: oy,
              width: ox,
              height: gh,
            }}>
            {Array.from({ length: rows }, (_, i) => (
              <View key={rows - i} className="flex-1 items-center justify-center">
                <Text
                  allowFontScaling={false}
                  className="text-center text-[10px] leading-[12px] text-muted font-bold">
                  {rows - i}
                </Text>
              </View>
            ))}
          </View>
        </>
      ) : null}

      {photo ? (
        <Image
          source={photo}
          resizeMode="cover"
          fadeDuration={0}
          style={{
            position: 'absolute',
            left: ox,
            top: oy,
            width: gw,
            height: gh,
            borderRadius: innerRadius,
          }}
        />
      ) : (
        <View
          style={{
            position: 'absolute',
            left: ox,
            top: oy,
            width: gw,
            height: gh,
            borderRadius: innerRadius,
            backgroundColor: panel.bg,
            overflow: 'hidden',
          }}>
          <Svg width={gw} height={gh} style={{ position: 'absolute', left: 0, top: 0 }}>
            <Path
              d={gridPath}
              stroke={panel.grid}
              strokeOpacity={panel.gridOpacity}
              strokeWidth={0.75}
            />
            <Path d={tnutsPath} fill={panel.tnut} fillOpacity={panel.tnutOpacity} />
          </Svg>
          <HoldLayers
            layout={layout}
            holdSetsKey={holdSetsKey}
            left={0}
            top={0}
            width={gw}
            height={gh}
            ownedOpacity={dimmed ? 0.72 : 1}
            unownedOpacity={0.16}
          />
        </View>
      )}
    </>
  );
});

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

/**
 * Only the active problem's ~6-12 holds (halos, LED rings, crisp 100%-opacity vector holds) and
 * optional inspection highlight. Renders in ~1 ms instead of rebuilding ~1,800 background SVG nodes.
 */
const ProblemOverlay = memo(function ProblemOverlay({
  width,
  height,
  ox,
  oy,
  cell,
  rows,
  layout,
  holds,
  lit,
  inspectedCoord,
  hasPhoto,
  panelBg,
  textColor,
}: {
  width: number;
  height: number;
  ox: number;
  oy: number;
  cell: number;
  rows: number;
  layout: LayoutId;
  holds?: ProblemHolds;
  lit: boolean;
  inspectedCoord?: string | null;
  hasPhoto: boolean;
  panelBg: string;
  textColor: string;
}) {
  const cx = (col: number) => ox + (col + 0.5) * cell;
  const cy = (row: number) => oy + (rows - row - 0.5) * cell;

  const chosen = useMemo(() => {
    const entries: { hold: string; role: Role; col: number; row: number }[] = [];
    const seen = new Set<string>();
    for (const role of ROLES) {
      for (const raw of holds?.[role] ?? []) {
        const hold = raw.trim().toUpperCase();
        const pos = parseHold(hold, rows);
        if (!pos) continue;
        // Later roles overwrite earlier ones (matches Map insertion order).
        if (seen.has(hold)) {
          const idx = entries.findIndex((e) => e.hold === hold);
          if (idx >= 0) entries[idx].role = role;
        } else {
          seen.add(hold);
          entries.push({ hold, role, col: pos.col, row: pos.row });
        }
      }
    }
    return entries;
  }, [holds, rows]);

  // The lights come on from the start of the problem to its finish.
  const order = useMemo(() => {
    if (!lit) return null;
    const byHeight = [...chosen].sort((a, b) => a.row - b.row);
    return new Map(byHeight.map((item, index) => [item.hold, index]));
  }, [chosen, lit]);

  if (chosen.length === 0 && !inspectedCoord) return null;

  const ring = cell * 0.94;
  const r = ring / 2;
  const baseScale = cell / 24.5;
  const inspectedPos = inspectedCoord ? parseHold(inspectedCoord, rows) : null;

  return (
    <Svg width={width} height={height} style={{ position: 'absolute', left: 0, top: 0 }}>
      {/* Lit LED halos glow softly behind the active problem holds and rings. */}
      {lit
        ? chosen.map(({ hold, role, col, row }) => (
            <Halo
              key={`halo-${hold}`}
              cx={cx(col)}
              cy={cy(row)}
              r={ring * 0.74}
              color={WALL[role]}
              order={order?.get(hold) ?? 0}
            />
          ))
        : null}

      {/* Problem holds stay 100% visible inside their Start / Hold / Finish LED rings. */}
      {chosen.map(({ hold, role, col, row }) => {
        const color = WALL[role];
        const x = cx(col);
        const y = cy(row);
        const physical = !hasPhoto ? holdAt(layout, hold) : undefined;
        return (
          <G key={hold}>
            <Circle
              cx={x}
              cy={y}
              r={r}
              fill={color}
              fillOpacity={hasPhoto ? 0.14 : 0.11}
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
                stroke={panelBg}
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
      {inspectedPos ? (
        <Circle
          cx={cx(inspectedPos.col)}
          cy={cy(inspectedPos.row)}
          r={r + 4.5}
          fill="none"
          stroke={textColor}
          strokeWidth={1.6}
          strokeDasharray="3 2.5"
        />
      ) : null}
    </Svg>
  );
});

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
 * The MoonBoard wall: renders each layout's real hold placements with 3D-shaded holds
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

  const holdSetsKey = holdSetsSignature(layout, holdSets);
  const hasProblem = Boolean(
    holds && (holds.start.length || holds.hold.length || holds.finish.length)
  );
  const innerRadius = Math.max(8, radius - 10);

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

  const board = (
    <View pointerEvents="none" style={{ width, height }}>
      <BoardBackdrop
        ox={ox}
        oy={oy}
        cell={cell}
        rows={rows}
        layout={layout}
        holdSetsKey={holdSetsKey}
        labels={labels}
        dark={dark}
        dimmed={hasProblem}
        photo={photo}
        innerRadius={innerRadius}
      />
      <ProblemOverlay
        width={width}
        height={height}
        ox={ox}
        oy={oy}
        cell={cell}
        rows={rows}
        layout={layout}
        holds={holds}
        lit={lit}
        inspectedCoord={inspectedCoord}
        hasPhoto={!!photo}
        panelBg={panel.bg}
        textColor={theme.text}
      />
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
 * The mini MoonBoard, the one problem thumbnail everywhere: matches the full board's plywood
 * panel, real hold layout (or local board photo) and green/blue/red LED rings. `height` sets
 * the size; it is 0.69 as wide, with square grid cells centred inside.
 */
export const ProblemThumb = memo(function ProblemThumb({
  holds,
  rows,
  layout: layoutProp,
  holdSets,
  height = 64,
}: {
  holds: ProblemHolds;
  rows: number;
  /** Physical MoonBoard layout to draw; defaults to 'mini2020' for 12 rows, '2019' for 18. */
  layout?: LayoutId;
  /** Hold sets bolted on the climber's wall; missing sets are dimmed. */
  holdSets?: number[];
  height?: number;
}) {
  const { dark } = useAppTheme();
  const layout: LayoutId = layoutProp ?? (rows === 12 ? 'mini2020' : '2019');
  const photo = BOARD_IMAGES[layout];
  const panel = dark ? BOARD_PANEL.dark : BOARD_PANEL.light;
  const holdSetsKey = holdSetsSignature(layout, holdSets);

  const width = height * 0.69;
  const pad = Math.max(2, height * 0.055);
  const cell = Math.min((width - 2 * pad) / COLUMNS.length, (height - 2 * pad) / rows);
  const gw = COLUMNS.length * cell;
  const gh = rows * cell;
  const ox = (width - gw) / 2;
  const oy = (height - gh) / 2;

  const r = Math.max(2.1, cell * 0.62);
  const stroke = Math.max(1.15, Math.min(2.1, cell * 0.42));
  const at = (hold: string) => {
    const p = parseHold(hold.trim().toUpperCase(), rows);
    return p ? { x: ox + (p.col + 0.5) * cell, y: oy + (rows - p.row - 0.5) * cell } : null;
  };

  return (
    <View
      className="overflow-hidden border border-line"
      style={{
        width,
        height,
        borderRadius: Math.min(10, height * 0.16),
        backgroundColor: panel.bg,
      }}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants">
      {photo ? (
        <Image
          source={photo}
          resizeMode="cover"
          fadeDuration={0}
          style={{ position: 'absolute', left: ox, top: oy, width: gw, height: gh }}
        />
      ) : (
        <HoldLayers
          layout={layout}
          holdSetsKey={holdSetsKey}
          left={ox}
          top={oy}
          width={gw}
          height={gh}
          ownedOpacity={0.62}
          unownedOpacity={0.14}
        />
      )}
      <Svg width={width} height={height}>
        {ROLES.flatMap((role) =>
          holds[role].map((hold) => {
            const p = at(hold);
            if (!p) return null;
            return (
              <G key={role + hold}>
                <Circle
                  cx={p.x}
                  cy={p.y}
                  r={r}
                  fill={WALL[role]}
                  fillOpacity={0.32}
                  stroke={WALL[role]}
                  strokeWidth={role === 'hold' ? stroke * 0.92 : stroke * 1.1}
                />
                {role === 'finish' && height >= 70 ? (
                  <Circle
                    cx={p.x}
                    cy={p.y}
                    r={r + stroke * 1.1}
                    fill="none"
                    stroke={WALL[role]}
                    strokeWidth={stroke * 0.55}
                  />
                ) : null}
              </G>
            );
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

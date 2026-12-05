import { getHoldSet, getLayout } from './boards';
import { parseHold } from './grid';
import type { LayoutId } from './types';

export type HoldShape = 'crimp' | 'pinch' | 'pocket' | 'sloper' | 'jug' | 'edge';

export type Compass = 'N' | 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW';

export type BoardHold = {
  /** Uppercase grid reference, e.g. "E6". */
  coord: string;
  col: number;
  row: number;
  /** Index into `HOLD_SETS` (0 = Original School Holds yellow, 1 = Set A white, etc.). */
  set: number;
  /** Sculpted silhouette family rendered by the SVG wall. */
  shape: HoldShape;
  /** Direction the primary catching surface faces (N = straight up). */
  direction: Compass;
  /** Clockwise rotation in degrees matching `direction` (N = 0, E = 90, S = 180, W = 270). */
  angle: number;
};

const COMPASS: readonly Compass[] = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];

const SHAPE_BY_CODE: Record<string, HoldShape> = {
  c: 'crimp',
  p: 'pinch',
  k: 'pocket',
  s: 'sloper',
  j: 'jug',
  e: 'edge',
};

export const SHAPE_LABEL: Record<HoldShape, string> = {
  crimp: 'Crimp',
  pinch: 'Pinch',
  pocket: 'Pocket',
  sloper: 'Sloper',
  jug: 'Jug',
  edge: 'Wood edge',
};

const SWATCH_LABEL: Record<ReturnType<typeof getHoldSet>['swatch'], string> = {
  yellow: 'Yellow',
  white: 'White',
  black: 'Black',
  red: 'Red',
  wood: 'Wood',
};

/**
 * Compact factual hold placement maps per MoonBoard layout.
 * Format: `<COORD>:<setId><shapeCode><compassIndex>` separated by spaces.
 * Set IDs match `HOLD_SETS` (0 = Original School Holds yellow, 1 = Set A white, 2 = Set B black,
 * 3 = Set C red, 4 = Wood A, 5 = Wood B, 6 = Wood C).
 */
const RAW_MAPS: Record<LayoutId, string> = {
  '2016':
    'A5:1c0 A9:2p7 A10:0c5 A11:0k3 A12:1c2 A13:0c0 A14:2s7 A15:1k0 A16:0c7 A18:2j0 ' +
    'B3:1k5 B4:0p5 B6:2p1 B7:0k4 B8:1c0 B9:1c1 B10:2s7 B11:1k7 B12:2p3 B13:1p7 B15:2c0 B16:1c7 B18:1c3 ' +
    'C5:2k0 C6:1k4 C7:0p0 C8:2p7 C9:0c6 C10:1s1 C11:1c6 C12:0c0 C13:2s7 C14:1k0 C15:0c7 C16:2p0 C18:0j0 ' +
    'D3:0p4 D5:1p7 D6:0k0 D7:2c0 D8:0c0 D9:1k1 D10:0p7 D11:2p5 D12:1p0 D13:0k0 D14:1c0 D15:2k7 D16:0c0 D17:1k0 D18:2j0 ' +
    'E6:2s7 E7:1p4 E8:2p0 E9:2c1 E10:1c7 E11:1c0 E12:2s1 E13:1k0 E14:2p2 E15:1p7 E16:2c7 E18:1c0 ' +
    'F5:1s0 F6:0c2 F7:1c7 F8:0c0 F9:0p0 F10:1p1 F11:2p1 F12:1s2 F13:2c7 F14:1c7 F15:0c0 F16:1k4 ' +
    'G2:1c0 G4:2s0 G6:2p5 G7:0c5 G8:1s0 G9:2c1 G10:2k1 G11:0c2 G12:1k1 G13:1p0 G14:2p2 G15:2c7 G16:0c0 G17:2k0 G18:1j6 ' +
    'H5:2c7 H7:0c3 H8:2s1 H9:0c2 H10:2p1 H11:1s6 H12:2c7 H13:2k7 H14:0c6 H15:0p1 H16:2p0 H18:0c0 ' +
    'I4:1k1 I5:0c0 I6:1p1 I7:2c1 I8:0c0 I9:2k3 I10:2s0 I11:1k0 I12:0c5 I13:1p2 I14:2c7 I15:2c7 I16:1c1 I18:2j1 ' +
    'J2:1c3 J5:2k7 J6:1k4 J7:2s0 J8:1p0 J9:1p3 J10:1s1 J11:0c0 J12:2k1 J13:2s0 J14:0p7 J16:2p2 ' +
    'K5:1p0 K6:0k0 K7:0c0 K8:0c0 K9:2s0 K10:0p4 K11:1p7 K12:0c0 K13:0k0 K14:2c1 K16:2s0 K18:1c6',
  '2017':
    'A1:3c0 A3:1p0 A4:3s7 A5:2c7 A6:3p2 A7:4s0 A8:2s7 A9:0c0 A10:4j0 A11:1s0 A12:3k7 A13:0c2 A14:3p0 A15:1k0 A16:1p7 A17:3s0 A18:1j0 ' +
    'B2:1c5 B3:3p3 B4:1k0 B5:4e0 B6:0c0 B7:0k0 B8:1c5 B9:2k0 B10:2s7 B11:3s0 B12:4e2 B13:2p0 B14:1s2 B15:4e0 B16:0c1 B17:0c0 B18:3c0 ' +
    'C1:2c4 C2:0c4 C3:0k6 C4:0c0 C5:0c4 C6:4s1 C7:2s0 C8:0c0 C9:4j2 C10:1s6 C11:4e3 C12:3p5 C13:1k7 C14:3s1 C15:0c7 C16:3s1 C17:2c7 C18:4j0 ' +
    'D1:0c6 D2:3c7 D3:2s5 D4:3c2 D5:2p6 D6:2c0 D7:4e0 D8:3p3 D9:1k7 D10:3s0 D11:0c7 D12:2p7 D13:4p6 D14:3k1 D15:2k1 D16:4s0 D17:1k0 D18:2j0 ' +
    'E1:3c6 E2:0c4 E3:3k5 E4:2k1 E5:4s0 E6:1k0 E7:3c6 E8:1p0 E9:4p0 E10:3k3 E11:1c3 E12:4s0 E13:3s5 E14:2p1 E15:4j6 E16:3s0 E17:3k5 E18:3c6 ' +
    'F2:1c4 F3:2p3 F4:1p0 F5:1s0 F6:3k7 F7:2k0 F8:3p5 F9:3s6 F10:0c5 F11:0c1 F12:2c4 F13:0c6 F14:0c0 F15:3p7 F16:0p0 F17:3c0 F18:2j0 ' +
    'G1:0c2 G2:3c4 G3:1c0 G4:2s0 G5:4p6 G6:1p1 G7:1p7 G8:2c7 G9:4e0 G10:2k7 G11:3p7 G12:4p0 G13:2p1 G14:1p0 G15:4p6 G16:2c7 G17:1c0 G18:0j0 ' +
    'H1:1c3 H2:0c4 H3:2p3 H4:0k3 H5:3k5 H6:0c0 H7:4s5 H8:3s1 H9:1p0 H10:1p2 H11:2c1 H12:3k5 H13:4e5 H14:2s0 H15:2s0 H16:4e5 H17:2p0 H18:1c0 ' +
    'I1:3c5 I2:2c3 I3:3p3 I4:2s1 I5:1p3 I6:4j0 I7:3s0 I8:1c1 I9:4e6 I10:3p1 I11:4p0 I12:1p2 I13:3s5 I14:0k2 I15:3k4 I16:1c7 I17:0c0 I18:4j0 ' +
    'J1:0c0 J2:3c1 J3:0k1 J4:1c0 J5:4e0 J6:2s0 J7:1k3 J8:0c0 J9:3s1 J10:0k2 J11:3k6 J12:4e0 J13:2s1 J14:3s0 J15:4e0 J16:3s6 J17:3s0 J18:3j0 ' +
    'K1:1c3 K2:3c4 K3:1k3 K4:3c0 K5:0c5 K6:3s0 K7:4e0 K8:2k0 K9:2s1 K10:4p0 K11:2p0 K12:0c0 K13:1s1 K14:3k1 K15:1c2 K16:2s1 K17:1k1 K18:0c0',
  '2019':
    'A1:2c5 A2:1c1 A3:2p5 A4:1s0 A5:6p2 A6:1c1 A7:4s2 A8:2s5 A9:1p3 A10:5p0 A11:5e0 A12:0c0 A13:5j3 A14:1k0 A15:6j2 A16:2p7 A18:2j0 ' +
    'B1:0c7 B2:2c5 B3:1k5 B4:0p4 B5:1p0 B6:5p0 B7:1s0 B8:5e3 B9:4e0 B10:0c3 B11:2s0 B12:4e5 B13:4j3 B14:6p0 B15:0c0 B16:1c0 B17:2s0 B18:5e0 ' +
    'C1:0c3 C2:2c1 C3:6p3 C4:0c7 C5:2k7 C6:4s1 C7:0p0 C8:2p0 C9:4j1 C10:4p1 C11:4e3 C12:1c7 C13:2s0 C14:5e1 C15:6e3 C16:5p1 C17:5e3 C18:2j2 ' +
    'D1:1c4 D2:0c5 D3:1k3 D4:1p7 D5:5p0 D6:0k7 D7:4e0 D8:0c4 D9:6s2 D10:1k0 D11:6e0 D12:5p0 D13:0k4 D14:4e2 D15:2k0 D16:0c7 D17:0p3 D18:1j0 ' +
    'E1:2c5 E2:0c0 E3:2c5 E4:4e5 E5:2s0 E6:5e0 E7:1p1 E8:6e1 E9:2c1 E10:6p3 E11:2k1 E12:1k5 E13:5e5 E14:0c7 E15:6e0 E16:4p6 E17:1c7 E18:4e6 ' +
    'F1:0c0 F2:2c4 F3:1p5 F4:2p0 F5:0k0 F6:2c0 F7:4e0 F8:1k7 F9:4p1 F10:5p7 F11:4j7 F12:6p0 F13:4e3 F14:6e6 F15:6s7 F16:1k1 F17:1p0 F18:0j0 ' +
    'G1:2c3 G2:1c3 G3:0c0 G4:0c2 G5:6j6 G6:1p5 G7:0c1 G8:5e1 G9:2c0 G10:2k6 G11:0c3 G12:5e0 G13:6e5 G14:4j3 G15:2c0 G16:4e2 G17:2k0 G18:4j2 ' +
    'H1:1c0 H2:2c4 H3:2p2 H4:1s1 H5:2c7 H6:6e5 H7:0c0 H8:4p5 H9:5p5 H10:6e5 H11:6p5 H12:1c0 H13:6e5 H14:0c0 H15:5e5 H16:1p0 H17:0c1 H18:2c0 ' +
    'I1:0c3 I2:1c3 I3:1k1 I4:4p0 I5:0c0 I6:4j0 I7:4p5 I8:1c0 I9:6e6 I10:4s1 I11:4p3 I12:4e7 I13:1p0 I14:5e0 I15:2c0 I16:2k0 I17:5s0 I18:1j0 ' +
    'J1:1c4 J2:2c3 J3:6p5 J4:2c2 J5:6e0 J6:1k0 J7:0p0 J8:2p7 J9:6e0 J10:0k1 J11:5e6 J12:4e6 J13:4s5 J14:1k2 J15:5p0 J16:0c0 J17:2c0 J18:5j0 ' +
    'K1:0c4 K2:2c3 K3:0p3 K4:1p3 K5:0c0 K6:4p7 K7:5e0 K8:2k0 K9:2s7 K10:1k2 K11:0c1 K12:4j1 K13:0k6 K14:5e0 K15:1c1 K16:4s6 K17:1k1 K18:0c0',
  mini2020:
    'A2:0c0 A3:0c3 A4:4p0 A5:0c2 A6:6e1 A7:0c0 A8:5e1 A9:6e0 A10:0c0 A11:5e0 A12:0j0 ' +
    'B2:4e1 B3:0c3 B4:5e0 B5:0c0 B6:4j0 B7:5e2 B8:4e3 B9:0c0 B10:4s0 B11:5e0 B12:4e0 ' +
    'C2:0c7 C3:6p3 C4:6p1 C5:4e3 C6:0c1 C7:5e3 C8:0c1 C9:4j3 C10:0k1 C11:5e3 C12:5j0 ' +
    'D2:0c4 D3:6j3 D4:0c2 D5:0c0 D6:6p0 D7:4e0 D8:0c3 D9:5s2 D10:4p0 D11:5p0 D12:5j0 ' +
    'E2:0c0 E3:5e5 E4:6e2 E5:4s0 E6:0p0 E7:6e6 E8:4j1 E9:0k0 E10:5e3 E11:6e7 E12:4e0 ' +
    'F2:0c1 F3:4e5 F4:6e6 F5:0k7 F6:6p0 F7:4e0 F8:5s5 F9:6j6 F10:4e7 F11:0c0 F12:5j0 ' +
    'G3:0c5 G4:0c3 G5:5e6 G6:4e2 G7:6e7 G8:0k1 G9:4e0 G10:0c0 G11:5s0 G12:0j0 ' +
    'H2:0c4 H3:6e5 H4:6p5 H5:4e5 H6:0c5 H7:5s5 H8:0p5 H9:6e5 H10:6e5 H11:5e5 H12:5e0 ' +
    'I2:0c0 I3:0c5 I4:6j0 I5:0c0 I6:4j0 I7:4p0 I8:0c7 I9:4e6 I10:0c1 I11:4p0 I12:4j0 ' +
    'J2:0c1 J3:0k5 J4:0c0 J5:6e0 J6:5s6 J7:0p0 J8:4e5 J9:6e0 J10:4p0 J11:5e6 J12:0j0 ' +
    'K2:0c7 K3:4p5 K4:5p0 K5:6e6 K6:6p7 K7:6p0 K8:0c7 K9:0c0 K10:0p0 K11:4e0 K12:0c0',
};

type ParsedLayout = {
  list: BoardHold[];
  byCoord: Map<string, BoardHold>;
};

const cache = new Map<LayoutId, ParsedLayout>();

function parseLayout(layout: LayoutId): ParsedLayout {
  const existing = cache.get(layout);
  if (existing) return existing;
  const rows = getLayout(layout).rows;
  const list: BoardHold[] = [];
  const byCoord = new Map<string, BoardHold>();
  for (const token of RAW_MAPS[layout].split(' ')) {
    const [coord, spec] = token.split(':');
    if (!coord || !spec) continue;
    const cell = parseHold(coord, rows);
    if (!cell) continue;
    const set = Number(spec[0]);
    const shape = SHAPE_BY_CODE[spec[1]] ?? 'crimp';
    const dirIndex = Number(spec[2]) % COMPASS.length;
    const direction = COMPASS[dirIndex] ?? 'N';
    const hold: BoardHold = {
      coord,
      col: cell.col,
      row: cell.row,
      set,
      shape,
      direction,
      angle: dirIndex * 45,
    };
    list.push(hold);
    byCoord.set(coord, hold);
  }
  const parsed = { list, byCoord };
  cache.set(layout, parsed);
  return parsed;
}

/** Every real bolted hold on this MoonBoard layout, lazily parsed and cached. */
export function holdsForLayout(layout: LayoutId): readonly BoardHold[] {
  return parseLayout(layout).list;
}

/** Look up the physical hold bolted at a coordinate on this layout, or undefined if empty. */
export function holdAt(layout: LayoutId, coord: string): BoardHold | undefined {
  return parseLayout(layout).byCoord.get(coord.trim().toUpperCase());
}

/**
 * Human-readable description of a hold for inspection and accessibility:
 * e.g. "Original School Holds (Yellow) · Crimp · NW".
 */
export function describeHold(layout: LayoutId, coord: string): string | undefined {
  const hold = holdAt(layout, coord);
  if (!hold) return undefined;
  const set = getHoldSet(hold.set);
  const color = SWATCH_LABEL[set.swatch];
  return `${set.name} (${color}) · ${SHAPE_LABEL[hold.shape]} · ${hold.direction}`;
}

import { COLUMNS } from './boards';
import { parseHold, ledIndex, type Wiring } from './grid';
import { type ProblemHolds, type Role } from './types';

/**
 * The LED kit's Bluetooth protocol, as reverse-engineered by e-sr/moonboard,
 * FabianRig/ArduinoMoonBoardLED and willslawrence/moonboard. Nordic UART, write only:
 * the box never answers.
 *
 * Safety: Rivet only ever writes plain ASCII hold frames (`[~MD*]l#...#`) to the Nordic UART RX
 * characteristic (`6e400002-...`). It never discovers or writes Nordic DFU / OTA firmware services,
 * so a connection cannot alter firmware or brick a control box.
 */
export const UART_SERVICE = '6e400001-b5a3-f393-e0a9-e50e24dcca9e';
export const UART_WRITE = '6e400002-b5a3-f393-e0a9-e50e24dcca9e';
/** Kits advertise as "MoonBoard A" unless renamed; V3+ boxes may advertise a 12-digit ID instead. */
export const DEVICE_NAME_PREFIX = 'moonboard';

/** One BLE write carries at most this many bytes. */
export const CHUNK_BYTES = 20;
/** Pause between chunks, as the known-good clients do. */
export const CHUNK_GAP_MS = 30;
/**
 * The box cuts long messages off without saying so, somewhere around 45 holds. Own problems
 * and encoded messages stop well short of it.
 */
export const MAX_HOLDS = 30;

const LETTER: Record<Role, string> = { start: 'S', hold: 'P', finish: 'E' };
/** Precedence when a hold appears in two roles: finish overrides start, which overrides hold. */
const ROLE_ORDER: Role[] = ['hold', 'start', 'finish'];

export type EncodeOptions = Wiring & {
  rows: number;
  /** Also light the LED above each hold (LED kit V2 and newer). */
  above?: boolean;
};

/**
 * A problem as the box expects it: `l#S5,P9,E18#`. Every message redraws the whole wall.
 * Holds go in ascending LED order; grouped by role the box mis-colours them. Duplicate LEDs,
 * out-of-range coordinates, and holds past `MAX_HOLDS` are dropped so a box never receives
 * malformed or out-of-bounds indices.
 */
export function encodeProblem(holds: ProblemHolds, options: EncodeOptions): string {
  const maxIndex = COLUMNS.length * options.rows;
  const byIndex = new Map<number, string>();
  for (const role of ROLE_ORDER) {
    for (const name of holds[role]) {
      const cell = parseHold(name, options.rows);
      if (!cell) continue;
      const index = ledIndex(cell, options.rows, options);
      if (index >= 0 && index < maxIndex) byIndex.set(index, LETTER[role]);
    }
  }
  const leds = [...byIndex.entries()]
    .map(([index, letter]) => ({ index, letter }))
    .sort((a, b) => a.index - b.index)
    .slice(0, MAX_HOLDS);
  const flags = (options.rows === 12 ? 'M' : '') + (options.above ? 'D' : '');
  const body = leds.map((led) => `${led.letter}${led.index}`).join(',');
  return `${flags ? `~${flags}*` : ''}l#${body}#`;
}

/** The message that blanks the wall: a problem with no holds. */
export const CLEAR = 'l##';

/**
 * The four corners, with green at bottom-left (A1) and red at top-right (K18/K12) so swapped
 * left/right or top/bottom wiring shows up immediately on the wall.
 */
export function encodeCorners(options: EncodeOptions): string {
  return encodeProblem(cornerHolds(options.rows), { ...options, above: false });
}

/** The corner pattern as holds, so the screen draws exactly what the wall is sent. */
export function cornerHolds(rows: number): ProblemHolds {
  return { start: ['A1'], hold: ['K1', `A${rows}`], finish: [`K${rows}`] };
}

/** Splits a message into BLE-sized writes. The protocol is plain ASCII. */
export function chunks(message: string, size = CHUNK_BYTES): string[] {
  const out: string[] = [];
  for (let i = 0; i < message.length; i += size) out.push(message.slice(i, i + size));
  return out;
}

/** True for a name a kit would advertise. */
export function isBoardName(name: string | null | undefined): boolean {
  return !!name && name.toLowerCase().startsWith(DEVICE_NAME_PREFIX);
}

/** True when a scanned BLE advertisement includes the Nordic UART Service UUID. */
export function hasUartService(serviceUUIDs: readonly string[] | null | undefined): boolean {
  return !!serviceUUIDs?.some((uuid) => uuid.toLowerCase() === UART_SERVICE);
}

/**
 * True when an advertised peripheral could be a MoonBoard control box: either its name starts
 * with "MoonBoard" (V1/V2/DIY default) or it advertises the Nordic UART service (renamed or
 * V3+ 12-digit ID control boxes).
 */
export function isBoardDevice(
  name: string | null | undefined,
  serviceUUIDs?: readonly string[] | null
): boolean {
  return isBoardName(name) || hasUartService(serviceUUIDs);
}

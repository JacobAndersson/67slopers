import { COLUMNS, getHoldSet, getLayout } from './boards';
import { holdsForLayout, type BoardHold, type HoldShape } from './hold-map';
import type { LayoutId } from './types';

/** Real physical PU resin & birch plywood palettes for MoonBoard hold sets. */
export type HoldMaterial = {
  body: string;
  lip: string;
  shadow: string;
  stroke: string;
  bolt: string;
  grain?: string;
};

export const HOLD_MATERIAL: Record<ReturnType<typeof getHoldSet>['swatch'], HoldMaterial> = {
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
export const BOARD_PANEL = {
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
} as const;

/**
 * Six sculpted climbing-hold silhouettes in normalized [-10, +10] space with the primary catching
 * surface facing North (up, y < 0). Rotating by compass `angle` turns the grip naturally.
 */
export type HoldSpec = {
  body: string;
  lip: string;
  depth?: string;
  cavity?: string;
  bolt: [number, number, number];
};

export const HOLD_SHAPES: Record<HoldShape, HoldSpec> = {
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

/** Pixels per grid cell in pre-rendered MoonBoard hold layer PNGs (~2.8x on phones). */
export const LAYER_CELL_PX = 56;

/** Contact shadow colour (matches PALETTE.nightDeep). */
const SHADOW_COLOR = '#0B0F1C';

/** One sculpted hold as SVG markup, matching `HoldGlyph` in `src/components/moon-board.tsx`. */
function holdSvgMarkup(hold: BoardHold, x: number, y: number, scale: number): string {
  const mat = HOLD_MATERIAL[getHoldSet(hold.set).swatch];
  const spec = HOLD_SHAPES[hold.shape];
  const [bx, by, br] = spec.bolt;
  const sx = (x + scale * 0.9).toFixed(2);
  const sy = (y + scale * 1.4).toFixed(2);
  const s = scale.toFixed(3);
  const parts: string[] = [
    `<g transform="translate(${sx},${sy}) rotate(${hold.angle}) scale(${s})">`,
    `<path d="${spec.body}" fill="${SHADOW_COLOR}" fill-opacity="0.28"/>`,
    `</g>`,
    `<g transform="translate(${x.toFixed(2)},${y.toFixed(2)}) rotate(${hold.angle}) scale(${s})">`,
    `<path d="${spec.body}" fill="${mat.body}" stroke="${mat.stroke}" stroke-width="0.95"/>`,
  ];
  if (mat.grain) {
    parts.push(
      `<line x1="-7.0" y1="-0.6" x2="7.0" y2="-0.6" stroke="${mat.grain}" stroke-width="0.9" stroke-opacity="0.65"/>`
    );
  }
  if (spec.cavity) {
    parts.push(`<path d="${spec.cavity}" fill="${mat.shadow}" fill-opacity="0.85"/>`);
  }
  if (spec.depth) {
    parts.push(
      `<path d="${spec.depth}" fill="none" stroke="${mat.shadow}" stroke-width="1.6" stroke-linecap="round" stroke-opacity="0.75"/>`
    );
  }
  parts.push(
    `<path d="${spec.lip}" fill="none" stroke="${mat.lip}" stroke-width="1.55" stroke-linecap="round" stroke-opacity="0.92"/>`,
    `<circle cx="${bx}" cy="${by}" r="${br}" fill="${mat.bolt}" fill-opacity="0.72"/>`,
    `</g>`
  );
  return parts.join('');
}

/**
 * Builds the transparent SVG for one layout's holds (all sets, or a single hold set when
 * `holdSetId` is specified). Rasterised at build time by `scripts/gen-moonboard-layers.mjs` so
 * `MoonBoard` and `ProblemThumb` display ~197 sculpted holds as a single GPU texture.
 */
export function buildHoldLayerSvg(layout: LayoutId, holdSetId?: number): string {
  const { rows } = getLayout(layout);
  const cell = LAYER_CELL_PX;
  const width = COLUMNS.length * cell;
  const height = rows * cell;
  const scale = cell / 24.5;
  const holds = holdsForLayout(layout).filter(
    (h) => holdSetId === undefined || h.set === holdSetId
  );
  const glyphs = holds
    .map((h) => holdSvgMarkup(h, (h.col + 0.5) * cell, (rows - h.row - 0.5) * cell, scale))
    .join('\n');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">\n${glyphs}\n</svg>\n`;
}

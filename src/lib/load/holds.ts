import { getHold, type Board, type Hold } from '../boards';
import {
  EDGE_EXPONENT,
  EDGE_FLAT_MM,
  EDGE_MIN_MM,
  EDGE_REF_MM,
  EDGE_SMALL_EXPONENT,
  EDGE_SMALL_MM,
  JUG,
  POCKET,
  SLOPER_ANGLE,
  SLOPER_BASE,
} from './constants';

/** Why a score is less exact than it looks; `copy.ts` words each one. */
export type LoadFlag = 'no-bodyweight' | 'no-hold' | 'tiny-edge' | 'sloper-angle' | 'no-grade';

export type Factor = { value: number; flags: LoadFlag[] };

/** How much harder an edge of `depthMm` is than a 20 mm one (1.0). */
export function edgeFactor(depthMm: number): number {
  const d = Math.max(EDGE_MIN_MM, depthMm);
  if (d >= EDGE_FLAT_MM) return (EDGE_REF_MM / EDGE_FLAT_MM) ** EDGE_EXPONENT;
  if (d >= EDGE_SMALL_MM) return (EDGE_REF_MM / d) ** EDGE_EXPONENT;
  // Steeper below 10 mm, meeting the curve above exactly at 10.
  return (
    (EDGE_REF_MM / EDGE_SMALL_MM) ** EDGE_EXPONENT * (EDGE_SMALL_MM / d) ** EDGE_SMALL_EXPONENT
  );
}

/** The sloper's angle multiplier; 1.0 when the angle is not known. */
export function sloperFactor(angle: number | null): number {
  if (angle === null) return 1;
  const points = SLOPER_ANGLE;
  if (angle <= points[0][0]) return points[0][1];
  for (let i = 1; i < points.length; i++) {
    const [a1, f1] = points[i];
    if (angle <= a1) {
      const [a0, f0] = points[i - 1];
      return f0 + ((f1 - f0) * (angle - a0)) / (a1 - a0);
    }
  }
  return points[points.length - 1][1];
}

function pocketFactor(fingers: number | null, mono: boolean): number {
  const n = fingers ?? (mono ? 1 : 4);
  return POCKET[Math.min(4, Math.max(1, Math.round(n)))];
}

/** One hold's factor against a 20 mm edge, by its type. */
export function holdFactor(hold: Hold | undefined): Factor {
  if (!hold) return { value: 1, flags: ['no-hold'] };
  const depth = (d: number | null): Factor =>
    d === null
      ? { value: 1, flags: [] }
      : { value: edgeFactor(d), flags: d < EDGE_MIN_MM ? ['tiny-edge'] : [] };
  switch (hold.type) {
    case 'edge':
      return depth(hold.depth);
    case 'pocket':
    case 'mono': {
      const d = depth(hold.depth);
      return { value: d.value * pocketFactor(hold.fingers, hold.type === 'mono'), flags: d.flags };
    }
    case 'sloper':
      return {
        value: SLOPER_BASE * sloperFactor(hold.angle),
        flags: hold.angle === null ? ['sloper-angle'] : [],
      };
    case 'jug':
      return { value: JUG, flags: [] };
    default:
      return { value: 1, flags: ['no-hold'] };
  }
}

/** A hang's grip: the mean of its holds' factors (the two hands may be on different holds). */
export function gripFactor(board: Board | undefined, holdIds?: string[]): Factor {
  if (!board || !holdIds?.length) return { value: 1, flags: ['no-hold'] };
  const factors = holdIds.map((id) => holdFactor(getHold(board, id)));
  if (factors.some((f) => f.flags.includes('no-hold'))) return { value: 1, flags: ['no-hold'] };
  return {
    value: factors.reduce((n, f) => n + f.value, 0) / factors.length,
    flags: [...new Set(factors.flatMap((f) => f.flags))],
  };
}

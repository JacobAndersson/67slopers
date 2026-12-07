/** A rectangle as fractions of the board's width and height, so it scales with any render. */
export type Fraction = { x: number; y: number; w: number; h: number };

export type HoldSide = 'left' | 'right' | 'center';

export type HoldManifest = {
  id: string;
  /** The layout's display label, e.g. "Medium edge". */
  label: string;
  side: HoldSide;
  /** 1 is the top strip (jugs and slopers), then rows down the board. */
  row: number;
  /** The mirrored hold, or null for a centre hold used by both hands. */
  pair: string | null;
  type: string;
  fingers: number | null;
  /** Community-measured depth in mm, or null for slopers and jugs. */
  depth: number | null;
  angle: number | null;
  box: Fraction;
  /** Where the highlight image sits on the board; the image itself is in `generated/images`. */
  overlay: Fraction;
};

export type BoardManifest = {
  id: string;
  name: string;
  /** Millimetres, for the aspect ratio. */
  width: number;
  height: number;
  holds: HoldManifest[];
};

export type HoldDiagramKind = 'jug' | 'sloper' | 'edge' | 'pocket' | 'mono';

export type HoldDiagram = {
  id: string;
  /** Primary silhouette path (also used for the active solid highlight). */
  d: string;
  kind: HoldDiagramKind;
  /** True for sculpted top-crown holds (row 1 jugs and slopers). */
  top?: boolean;
  /** Sloper angle in degrees (e.g. 20, 25, 35, 45) for steepness shading. */
  angle?: number;
  /** Hold depth in mm for subtle cavity shading on pockets and edges. */
  depth?: number;
  /** Curved dome sloper (e.g. Metolius round sloper) vs planar bevel sloper. */
  round?: boolean;
  /** Inner sculpted bucket/recess shadow path (corner & top jugs). */
  scoop?: string;
  /** Front rollover lip shadow crease path. */
  lip?: string;
  /** Top-lit specular crest highlight path. */
  crest?: string;
  /** Angled side bevel transition facet (e.g. Beastmaker stepped slopers). */
  facet?: string;
  /** Subtle extra fill for shaped-top rails. */
  faint?: boolean;
};

/**
 * A hangboard as a 3D-shaded architectural diagram (scripts/gen-board-diagrams.mjs): every path
 * is in board millimetres, viewBox 0 0 width height.
 */
export type BoardDiagram = {
  width: number;
  height: number;
  /** The board's outer silhouette. */
  plate: string;
  /** Lower-tier stepped region below the ledge, when the board has a lower tier. */
  lowerFace?: string;
  /** Curved or straight crease along the lower-tier step. */
  ledgePath?: string;
  /** Subtle top-edge highlight curve along the board's crown. */
  topRim?: string;
  /** Legacy straight ledge fallback. */
  ledge: { x: number; y: number; w: number } | null;
  /** One sculpted shape per hold. */
  holds: HoldDiagram[];
};

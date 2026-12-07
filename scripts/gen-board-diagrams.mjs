// Turns every hangboard's layout.json into 3D-shaded diagram geometry for the app.
//
//   node scripts/gen-board-diagrams.mjs
//
// Writes src/lib/boards/generated/diagrams.ts: per board its size in mm, silhouette plate,
// stepped lower-tier face & crease, and sculpted paths per hold (silhouette + 3D accents:
// bucket scoop, top-lit crest, rollover lip, and bevel facets), all in board millimetres.
// `HangboardDiagram` (src/components/hangboard-diagram.tsx) renders them in pure monochrome
// ink so every board reads with clear 3D form in light mode, dark mode, and on timer grounds.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const BOARDS = [
  'beastmaker-1000',
  'beastmaker-2000',
  'tension-grindstone-mk2',
  'metolius-simulator-3d',
  'metolius-project',
  'metolius-wood-grips-compact',
  'metolius-wood-grips-deluxe',
  'fika-vetelangd',
];

const n = (v) => Number(v.toFixed(2));
const f = (v) => String(n(v));

function roundRect(x, y, w, h, r) {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  if (!r) return `M${f(x)} ${f(y)}H${f(x + w)}V${f(y + h)}H${f(x)}Z`;
  return (
    `M${f(x + r)} ${f(y)}H${f(x + w - r)}A${f(r)} ${f(r)} 0 0 1 ${f(x + w)} ${f(y + r)}` +
    `V${f(y + h - r)}A${f(r)} ${f(r)} 0 0 1 ${f(x + w - r)} ${f(y + h)}` +
    `H${f(x + r)}A${f(r)} ${f(r)} 0 0 1 ${f(x)} ${f(y + h - r)}` +
    `V${f(y + r)}A${f(r)} ${f(r)} 0 0 1 ${f(x + r)} ${f(y)}Z`
  );
}

/** A rectangle with distinct top and bottom corner radii (great for top-bar jugs and slopers). */
function roundRectCorners(x, y, w, h, rtl, rtr, rbr, rbl) {
  const cap = (r) => Math.max(0, Math.min(r, w / 2, h / 2));
  const tl = cap(rtl);
  const tr = cap(rtr);
  const br = cap(rbr);
  const bl = cap(rbl);
  return (
    `M${f(x + tl)} ${f(y)}` +
    `H${f(x + w - tr)}` +
    (tr ? `A${f(tr)} ${f(tr)} 0 0 1 ${f(x + w)} ${f(y + tr)}` : '') +
    `V${f(y + h - br)}` +
    (br ? `A${f(br)} ${f(br)} 0 0 1 ${f(x + w - br)} ${f(y + h)}` : '') +
    `H${f(x + bl)}` +
    (bl ? `A${f(bl)} ${f(bl)} 0 0 1 ${f(x)} ${f(y + h - bl)}` : '') +
    `V${f(y + tl)}` +
    (tl ? `A${f(tl)} ${f(tl)} 0 0 1 ${f(x + tl)} ${f(y)}` : '') +
    'Z'
  );
}

function ellipse(x, y, w, h) {
  const rx = w / 2;
  const ry = h / 2;
  const cx = x + rx;
  const cy = y + ry;
  return `M${f(cx - rx)} ${f(cy)}A${f(rx)} ${f(ry)} 0 1 0 ${f(cx + rx)} ${f(cy)}A${f(rx)} ${f(ry)} 0 1 0 ${f(cx - rx)} ${f(cy)}Z`;
}

/** Mirror an SVG path command list horizontally across `W` (supports M, L, Q, C, A, Z). */
function mirrorPathCommands(cmds, W, flip) {
  return cmds
    .map(([cmd, ...v]) => {
      if (cmd === 'Z') return 'Z';
      if (cmd === 'A') {
        const [rx, ry, rot, large, sweep, x, y] = v;
        const nx = flip ? W - x : x;
        const nsweep = flip ? (sweep ? 0 : 1) : sweep;
        return `A${f(rx)} ${f(ry)} ${rot} ${large} ${nsweep} ${f(nx)} ${f(y)}`;
      }
      const vals = flip ? v.map((num, i) => (i % 2 === 0 ? W - num : num)) : v;
      return cmd + vals.map(f).join(' ');
    })
    .join(' ');
}

/**
 * Beastmaker 1000 sculpted wrap-around corner jug: generous organic corner arc, soft rounded
 * inner tips, deep curved inner bucket scoop, bright outer shoulder crest, and rollover lip.
 */
function beastmakerCornerJug(h, R, W) {
  const flip = h.side === 'right';
  const iw = h.inner.w; // 30
  const ih = h.inner.h; // 28
  const x1 = flip ? h.w : h.x + h.w; // 128
  const hh = h.h; // 60
  const r = Math.min(R, hh);

  // Main silhouette with rounded inner end (at x1) and soft lower tip (at y=hh).
  const d = mirrorPathCommands(
    [
      ['M', x1 - 7, 0.8],
      ['Q', x1 - 0.8, 0.8, x1 - 0.8, 7.5],
      ['L', x1 - 0.8, ih - 7],
      ['Q', x1 - 0.8, ih, x1 - 8, ih],
      ['L', 49, ih],
      ['Q', iw, ih, iw, 47],
      ['L', iw, hh - 4.5],
      ['Q', iw, hh, iw - 4.5, hh],
      ['L', 2, hh],
      ['Q', 0.8, hh, 0.8, hh - 1.5],
      ['A', r - 0.8, r - 0.8, 0, 0, 1, r, 0.8],
      ['Z'],
    ],
    W,
    flip
  );

  // Deep concave finger scoop hugging the inner wall of the jug.
  const scoop = mirrorPathCommands(
    [
      ['M', iw - 4.8, hh - 7.5],
      ['L', iw - 4.8, 45.5],
      ['Q', iw - 4.8, ih - 4.2, 49, ih - 4.2],
      ['L', x1 - 9, ih - 4.2],
    ],
    W,
    flip
  );

  // Top-lit wooden shoulder crest catching overhead light along the upper-outer brow
  // (tapers off before the vertical side so it reads as sculpted wood, not a uniform tube).
  const crest = mirrorPathCommands(
    [
      ['M', 14.5, hh - 19],
      ['Q', 21, 8.2, r, 7.8],
      ['L', x1 - 11, 7.8],
    ],
    W,
    flip
  );

  // Inner rollover ridge separating the convex brow from the recessed finger bucket.
  const lip = mirrorPathCommands(
    [
      ['M', 20.5, hh - 15],
      ['Q', 25, 16.5, r, 16.2],
      ['L', x1 - 10, 16.2],
    ],
    W,
    flip
  );

  return { d, scoop, crest, lip };
}

/** Beastmaker 1000 stepped 35° sloper sitting between the raised corner jug and 20° center block. */
function beastmaker1000Sloper35(h, W) {
  const flip = h.side === 'right';
  const x0 = 128;
  const x1 = 216.5;
  const notchX = 146;
  const notchY = 10.5;
  const topY = 1.2;
  const botY = 24;

  const d = mirrorPathCommands(
    [
      ['M', x0 + 0.5, notchY],
      ['L', notchX, topY],
      ['L', x1 - 3, topY],
      ['Q', x1, topY, x1, topY + 3],
      ['L', x1, botY - 3],
      ['Q', x1, botY, x1 - 3, botY],
      ['L', x0 + 3.5, botY],
      ['Q', x0 + 0.5, botY, x0 + 0.5, botY - 3],
      ['Z'],
    ],
    W,
    flip
  );

  // Angled 3D side transition cheek descending from the top shoulder down toward the jug.
  const facet = mirrorPathCommands(
    [
      ['M', x0 + 0.8, notchY + 0.4],
      ['L', notchX, topY + 0.4],
      ['L', notchX, botY - 2],
      ['L', x0 + 0.8, botY - 2],
      ['Z'],
    ],
    W,
    flip
  );

  const crest = mirrorPathCommands(
    [
      ['M', x0 + 2.5, notchY + 1.2],
      ['L', notchX + 0.5, topY + 2.2],
      ['L', x1 - 4.5, topY + 2.2],
    ],
    W,
    flip
  );

  const lip = mirrorPathCommands(
    [
      ['M', x0 + 4, botY - 2.2],
      ['L', x1 - 4, botY - 2.2],
    ],
    W,
    flip
  );

  return { d, facet, crest, lip };
}

/** Beastmaker 1000 center 20° sloper: flatter visible elevation than the 35° slopers beside it. */
function beastmaker1000Sloper20(h) {
  const x = h.x + 1.5;
  const w = h.w - 3;
  const y = 1.2;
  const hh = 18.2;
  const d = roundRect(x, y, w, hh, 3.2);
  const crest = `M${f(x + 4)} ${f(y + 2.4)}H${f(x + w - 4)}`;
  const lip = `M${f(x + 4)} ${f(y + hh - 2.2)}H${f(x + w - 4)}`;
  return { d, crest, lip };
}

/** Beastmaker 2000 top slopers: graduated height & steepness (45° steepest -> 35° -> proud 20°). */
function beastmaker2000Sloper(h, W) {
  const angle = h.angle_deg ?? 35;
  const flip = h.side === 'right';
  const g = 1.4;
  if (angle === 20) {
    const x = h.x + g;
    const w = h.w - g * 2;
    const y = 1.2;
    const hh = 21.5;
    const d = roundRect(x, y, w, hh, 3.5);
    const crest = `M${f(x + 5)} ${f(y + 2.5)}H${f(x + w - 5)}`;
    const lip = `M${f(x + 5)} ${f(y + hh - 2.4)}H${f(x + w - 5)}`;
    return { d, crest, lip };
  }

  // Build in left-side coordinates, then mirror for right side.
  const lx = flip ? W - (h.x + h.w) : h.x;
  const lw = h.w;
  const isOuter = angle >= 45;
  const topY = isOuter ? 5.2 : 3.2;
  const stepTopY = isOuter ? 2.6 : 1.5;
  const botY = isOuter ? 30.2 : 26.6;
  const x0 = lx + (isOuter ? 1.2 : g);
  const x1 = lx + lw - g;
  const bevel = isOuter ? 13 : 10;

  const d = mirrorPathCommands(
    [
      ['M', x0 + (isOuter ? 6 : 2.5), topY],
      ['L', x1 - bevel, topY],
      ['L', x1 - 2.5, stepTopY],
      ['Q', x1, stepTopY, x1, stepTopY + 2.6],
      ['L', x1, botY - 3],
      ['Q', x1, botY, x1 - 3, botY],
      ['L', x0 + 3, botY],
      ['Q', x0, botY, x0, botY - 3],
      ['L', x0, topY + (isOuter ? 6 : 2.5)],
      ['Q', x0, topY, x0 + (isOuter ? 6 : 2.5), topY],
      ['Z'],
    ],
    W,
    flip
  );

  // Angled 3D side transition cheek rising toward the prouder neighboring sloper.
  const facet = mirrorPathCommands(
    [
      ['M', x1 - bevel, topY + 0.3],
      ['L', x1 - 1.2, stepTopY + 0.5],
      ['L', x1 - 1.2, botY - 1.6],
      ['L', x1 - bevel, botY - 1.6],
      ['Z'],
    ],
    W,
    flip
  );

  const crest = mirrorPathCommands(
    [
      ['M', x0 + (isOuter ? 7 : 4), topY + 2.4],
      ['L', x1 - bevel, topY + 2.4],
      ['L', x1 - 3.5, stepTopY + 2.2],
    ],
    W,
    flip
  );

  const lip = mirrorPathCommands(
    [
      ['M', x0 + 4.5, botY - 2.4],
      ['L', x1 - 4.5, botY - 2.4],
    ],
    W,
    flip
  );

  return { d, facet, crest, lip };
}

function topChain(outline) {
  let best = 0;
  for (let j = 0; j < outline.length; j++) {
    const [x, y] = outline[j];
    const [bx, by] = outline[best];
    if (x > bx || (x === bx && -y > -by)) best = j;
  }
  return outline.slice(0, best + 1).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
}

function yTop(chain, px) {
  for (let i = 0; i < chain.length - 1; i++) {
    const [ax, ay] = chain[i];
    const [bx, by] = chain[i + 1];
    if (ax <= px && px <= bx) return bx === ax ? ay : ay + ((by - ay) * (px - ax)) / (bx - ax);
  }
  return px < chain[0][0] ? chain[0][1] : chain[chain.length - 1][1];
}

/** Smooth rounded polygon from an array of [x, y] points with corner radius `r`. */
function roundedPolygon(pts, r) {
  const m = pts.length;
  const parts = [];
  for (let i = 0; i < m; i++) {
    const prev = pts[(i - 1 + m) % m];
    const curr = pts[i];
    const next = pts[(i + 1) % m];
    const v1x = prev[0] - curr[0];
    const v1y = prev[1] - curr[1];
    const v2x = next[0] - curr[0];
    const v2y = next[1] - curr[1];
    const len1 = Math.hypot(v1x, v1y);
    const len2 = Math.hypot(v2x, v2y);
    const rr = Math.min(r, len1 * 0.4, len2 * 0.4);
    const p1x = curr[0] + (v1x / (len1 || 1)) * rr;
    const p1y = curr[1] + (v1y / (len1 || 1)) * rr;
    const p2x = curr[0] + (v2x / (len2 || 1)) * rr;
    const p2y = curr[1] + (v2y / (len2 || 1)) * rr;
    parts.push(
      `${i === 0 ? 'M' : 'L'}${f(p1x)} ${f(p1y)} Q${f(curr[0])} ${f(curr[1])} ${f(p2x)} ${f(p2y)}`
    );
  }
  return parts.join(' ') + ' Z';
}

/** Smooth open polyline/spline through [x, y] points. */
function smoothPolyline(pts) {
  if (pts.length < 2) return undefined;
  if (pts.length === 2) return `M${f(pts[0][0])} ${f(pts[0][1])} L${f(pts[1][0])} ${f(pts[1][1])}`;
  const out = [`M${f(pts[0][0])} ${f(pts[0][1])}`];
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = (pts[i][0] + pts[i + 1][0]) / 2;
    const my = (pts[i][1] + pts[i + 1][1]) / 2;
    out.push(`Q${f(pts[i][0])} ${f(pts[i][1])} ${f(mx)} ${f(my)}`);
  }
  const last = pts[pts.length - 1];
  out.push(`L${f(last[0])} ${f(last[1])}`);
  return out.join(' ');
}

/** Shaped-top holds (Metolius Simulator 3D, Project, Wood Grips): smooth contoured 3D jugs & slopers. */
function shapedTopHold(h, outline) {
  const chain = topChain(outline);
  const g = 2.5;
  const steps = 8;
  const xs = Array.from({ length: steps + 1 }, (_, i) => h.x + g + ((h.w - 2 * g) * i) / steps);
  const tops = xs.map((px) => Math.max(h.y, yTop(chain, px)) + g);
  const bottom = h.y + h.h - g;
  if (Math.min(...tops) >= bottom - 2) return null;

  const isJug = h.type === 'jug';
  const isRound = /round/i.test(h.label ?? '');
  const mid = Math.floor(steps / 2);
  const topPts = xs.map((px, i) => [px, Math.min(tops[i], bottom - 3)]);
  const botCurveDip = isRound ? 2.4 : isJug ? 1.6 : 0;
  const botAt = (i) => {
    const u = Math.abs((i - mid) / mid); // 0 at center, 1 at ends
    return bottom + (isRound ? 1.2 * (1 - u * u) : 0) - botCurveDip * u * u;
  };
  const botPts = [
    [xs[steps], botAt(steps)],
    [xs[mid], botAt(mid)],
    [xs[0], botAt(0)],
  ];
  const d = roundedPolygon([...topPts, ...botPts], 4.5);

  // Sample accent curves strictly inside the hold's real vertical span where height >= 6.5 mm,
  // so tapered/stepped Metolius corner jugs and angled slopers never have stray lines poking out.
  const band = (frac, minH = 6.5, trimEnds = 1) => {
    const pts = [];
    for (let i = trimEnds; i <= steps - trimEnds; i++) {
      const ty = topPts[i][1];
      const by = botAt(i);
      const localH = by - ty;
      if (localH < minH) continue;
      pts.push([xs[i], ty + localH * frac]);
    }
    return smoothPolyline(pts);
  };

  if (isJug) {
    const scoop = band(0.32, 7.5, 1);
    const crest = band(0.64, 7.5, 1);
    const lip = band(0.86, 6.5, 1);
    return {
      d,
      ...(scoop ? { scoop } : {}),
      ...(crest ? { crest } : {}),
      ...(lip ? { lip } : {}),
      faint: true,
    };
  }

  if (isRound) {
    const crest = band(0.32, 7, 1);
    const lip = band(0.85, 6, 1);
    return { d, ...(crest ? { crest } : {}), ...(lip ? { lip } : {}), round: true, faint: true };
  }

  // Flat top sloper following the board crown.
  const crest = band(0.24, 6.5, 1);
  const lip = band(0.86, 6, 1);
  return { d, ...(crest ? { crest } : {}), ...(lip ? { lip } : {}), faint: true };
}

/** Full-width top bar jug (Tension Grindstone Mk2). */
function topBarJug(h, R) {
  const x = h.x + 1.5;
  const y = h.y + 1.5;
  const w = h.w - 3;
  const hh = h.h - 2.2;
  const d = roundRectCorners(x, y, w, hh, Math.max(4, R - 1.5), Math.max(4, R - 1.5), 3, 3);
  const crest = `M${f(x + 8)} ${f(y + 2.6)} H${f(x + w - 8)}`;
  const scoop = `M${f(x + 6)} ${f(y + hh - 4.5)} H${f(x + w - 6)}`;
  const lip = `M${f(x + 5)} ${f(y + hh - 1.6)} H${f(x + w - 5)}`;
  return { d, crest, scoop, lip };
}

/** Top-edge planar sloper (e.g. FIKA Vetelängd alternating 25° / 35° slopers). */
function topPlanarSloper(h) {
  const angle = h.angle_deg ?? 30;
  const g = 1.4;
  const x = h.x + g;
  const y = 1.2;
  const w = h.w - g * 2;
  // Steeper slopers expose slightly more vertical height in front elevation.
  const hh = angle >= 35 ? h.h - 0.8 : h.h - 3.2;
  const d = roundRect(x, y, w, hh, 3.2);
  const crest = `M${f(x + 4)} ${f(y + 2.4)} H${f(x + w - 4)}`;
  const lip = `M${f(x + 4)} ${f(y + hh - 2.2)} H${f(x + w - 4)}`;
  return { d, crest, lip };
}

function ledgeOf(id) {
  const file = join(root, 'assets', 'boards', id, 'base.svg');
  if (!existsSync(file)) return null;
  const m = readFileSync(file, 'utf8').match(/id="lower-face"[^>]*?y1="([\d.]+)"/);
  return m ? Number(m[1]) : null;
}

const out = {};
for (const id of BOARDS) {
  const L = JSON.parse(readFileSync(join(root, 'hangboard-models', id, 'layout.json'), 'utf8'));
  const bw = L.size_mm.width;
  const bh = L.size_mm.height;
  const R = Math.min(L.corner_radius_mm ?? 8, bh / 2);
  const outline = L.outline;

  // Board outer silhouette: Beastmaker 1000 gets its iconic stepped top shoulder notches.
  let plate;
  if (id === 'beastmaker-1000') {
    plate =
      `M${f(R)} 0 H125 Q128 0 128 3 V10 L146 0 H434 L452 10 V3 Q452 0 455 0 ` +
      `H${f(bw - R)} A${f(R)} ${f(R)} 0 0 1 ${f(bw)} ${f(R)} ` +
      `V${f(bh - R)} A${f(R)} ${f(R)} 0 0 1 ${f(bw - R)} ${f(bh)} ` +
      `H${f(R)} A${f(R)} ${f(R)} 0 0 1 0 ${f(bh - R)} ` +
      `V${f(R)} A${f(R)} ${f(R)} 0 0 1 ${f(R)} 0 Z`;
  } else if (outline) {
    plate = roundedPolygon(outline, 5);
  } else {
    plate = roundRect(0, 0, bw, bh, R);
  }

  // Lower tier step geometry (curved sculpted tier on Beastmaker 1000/2000).
  const ledgeY = L.lower_tier ? ledgeOf(id) : null;
  const inset = R > 20 ? R * 0.35 : 0;
  const ledge = ledgeY ? { x: n(inset + 4), y: n(ledgeY), w: n(bw - 2 * inset - 8) } : null;
  let lowerFace;
  let ledgePath;
  if (id === 'beastmaker-1000') {
    ledgePath = 'M0 82 Q10 96 34 96 H546 Q570 96 580 82';
    lowerFace = `${ledgePath} V150 H0 Z`;
  } else if (ledgeY) {
    const dip = Math.max(0, ledgeY - 5);
    ledgePath = `M0 ${f(dip)} Q12 ${f(ledgeY)} 28 ${f(ledgeY)} H${f(bw - 28)} Q${f(bw - 12)} ${f(ledgeY)} ${f(bw)} ${f(dip)}`;
    lowerFace = `${ledgePath} V${f(bh)} H0 Z`;
  }

  const holds = [];
  for (const h of L.holds) {
    const { x: hx, y: hy, w: hw, h: hh } = h;
    const shape = h.shape ?? 'rect';
    const kind = h.type ?? 'edge';
    const isTop = h.row === 1 && (kind === 'jug' || kind === 'sloper');
    const entry = {
      id: h.id,
      d: '',
      kind,
      ...(isTop ? { top: true } : {}),
      ...(typeof h.angle_deg === 'number' ? { angle: h.angle_deg } : {}),
      ...(typeof h.depth_mm === 'number' ? { depth: h.depth_mm } : {}),
    };

    if (id === 'beastmaker-1000' && shape === 'corner') {
      Object.assign(entry, beastmakerCornerJug(h, R, bw));
    } else if (id === 'beastmaker-1000' && kind === 'sloper' && h.angle_deg === 35) {
      Object.assign(entry, beastmaker1000Sloper35(h, bw));
    } else if (id === 'beastmaker-1000' && kind === 'sloper' && h.angle_deg === 20) {
      Object.assign(entry, beastmaker1000Sloper20(h));
    } else if (id === 'beastmaker-2000' && kind === 'sloper') {
      Object.assign(entry, beastmaker2000Sloper(h, bw));
    } else if (id === 'tension-grindstone-mk2' && kind === 'jug') {
      Object.assign(entry, topBarJug(h, R));
    } else if (shape === 'circle') {
      entry.d = ellipse(hx, hy, hw, hh);
    } else if (shape === 'stadium') {
      entry.d = roundRect(hx, hy, hw, hh, Math.min(hw, hh) / 2);
    } else if (outline && hy < 60) {
      const shaped = shapedTopHold(h, outline);
      if (!shaped) continue;
      Object.assign(entry, shaped);
    } else if (isTop && kind === 'sloper') {
      Object.assign(entry, topPlanarSloper(h));
    } else {
      // Milled flat edges (e.g. Tension Grindstone Mk2).
      const g = 1.5;
      const top = hy <= 0.5;
      entry.d = roundRect(
        hx + g,
        hy + (top ? 2 : g),
        hw - 2 * g,
        hh - g - (top ? 2 : g),
        Math.min(hh / 2, 3.5)
      );
    }

    holds.push(entry);
  }

  out[id] = {
    width: bw,
    height: bh,
    plate,
    ...(lowerFace ? { lowerFace } : {}),
    ...(ledgePath ? { ledgePath } : {}),
    ledge,
    holds,
  };
}

const body = `// Generated by scripts/gen-board-diagrams.mjs from hangboard-models/*/layout.json. Do not edit.
import type { BoardDiagram } from '../types';

export const BOARD_DIAGRAMS: Record<string, BoardDiagram> = ${JSON.stringify(out, null, 2)};
`;
writeFileSync(join(root, 'src/lib/boards/generated/diagrams.ts'), body);
console.log(`Wrote 3D diagrams for ${BOARDS.length} boards.`);

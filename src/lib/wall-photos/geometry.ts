/**
 * Gravity maths for wall photos. Pure, so `npm test` reaches it.
 *
 * Expo's DeviceMotion `accelerationIncludingGravity` points the way gravity pulls, in the
 * phone's frame, on both platforms: x to the right of the screen, y to its top, z out of the
 * screen. A phone lying face up reads about (0, 0, -9.81); one held upright in portrait reads
 * about (0, -9.81, 0).
 */

export type Vec3 = { x: number; y: number; z: number };

const DEG = 180 / Math.PI;

export function length(v: Vec3): number {
  return Math.hypot(v.x, v.y, v.z);
}

export function normalize(v: Vec3): Vec3 {
  const l = length(v) || 1;
  return { x: v.x / l, y: v.y / l, z: v.z / l };
}

export function mean(vectors: readonly Vec3[]): Vec3 | null {
  if (!vectors.length) return null;
  const sum = vectors.reduce((a, v) => ({ x: a.x + v.x, y: a.y + v.y, z: a.z + v.z }), {
    x: 0,
    y: 0,
    z: 0,
  });
  return { x: sum.x / vectors.length, y: sum.y / vectors.length, z: sum.z / vectors.length };
}

/** Angle between two vectors in degrees. */
export function angleBetween(a: Vec3, b: Vec3): number {
  const na = normalize(a);
  const nb = normalize(b);
  const dot = na.x * nb.x + na.y * nb.y + na.z * nb.z;
  return Math.acos(Math.min(1, Math.max(-1, dot))) * DEG;
}

/** Root-mean-square angle, in degrees, of the samples around their mean: how still the phone was. */
export function spread(vectors: readonly Vec3[]): number {
  const m = mean(vectors);
  if (!m || vectors.length < 2) return 0;
  const sq = vectors.reduce((a, v) => a + angleBetween(v, m) ** 2, 0);
  return Math.sqrt(sq / vectors.length);
}

/**
 * How far the back of the phone (where the camera looks) points above the horizon, in degrees.
 *
 * Laid with its back flat on a wall, this is the wall's angle past vertical: 0 on a vertical
 * wall, 40 on a 40° overhang, negative on a slab. Held up to take a photo, it is how far the
 * camera looks up.
 */
export function backElevation(gravity: Vec3): number {
  const g = normalize(gravity);
  return Math.asin(Math.min(1, Math.max(-1, g.z))) * DEG;
}

/**
 * How far the picture's horizon is turned from the nearest of the four ways to hold the phone,
 * in degrees (positive: clockwise). 0 when the phone is held level or aimed nearly straight up/down.
 */
export function horizonTilt(gravity: Vec3): number {
  const mag = length(gravity);
  if (mag === 0 || Math.hypot(gravity.x, gravity.y) < 0.15 * mag) return 0;
  const roll = Math.atan2(gravity.x, -gravity.y) * DEG;
  return roll - Math.round(roll / 90) * 90;
}

export type WallEdge = 'left' | 'right';

/**
 * Wall angle past vertical (degrees) with a long side edge of the phone pressed along the wall's
 * fall line, screen facing sideways: 0 on vertical, positive on overhang (+90 on a roof),
 * negative on a slab.
 *
 * - Right edge (+x) on wall: overhangs lean left (-x), so -g.x > 0.
 * - Left edge (-x) on wall: overhangs lean right (+x), so +g.x > 0.
 */
export function edgeAngle(gravity: Vec3, edge: WallEdge): number {
  const sx = edge === 'left' ? gravity.x : -gravity.x;
  return Math.atan2(sx, -gravity.y) * DEG;
}

/**
 * Why a side-edge gravity reading cannot be trusted yet, or `null` when the phone is held
 * properly upright on its edge.
 *
 * - `flat`: screen is tilted more than ~20° toward the floor or ceiling (|g_z / |g|| >= 0.34).
 * - `upsideDown`: phone is turned past a ~101° roof / held upside down.
 */
export function edgePoseIssue(gravity: Vec3): 'flat' | 'upsideDown' | null {
  const mag = length(gravity);
  if (mag === 0) return 'flat';
  const ny = gravity.y / mag;
  const nz = gravity.z / mag;
  if (Math.abs(nz) >= 0.34) return 'flat';
  if (ny >= 0.2) return 'upsideDown';
  return null;
}

/** Short human description of a wall angle: "Overhang", "Slab", "Vertical", or "Roof". */
export function angleKind(angle: number): 'Vertical' | 'Overhang' | 'Slab' | 'Roof' {
  if (Math.abs(angle) < 0.5) return 'Vertical';
  if (angle >= 88) return 'Roof';
  return angle > 0 ? 'Overhang' : 'Slab';
}

/**
 * Whether the phone is held roughly upright or upside-down (portrait, not sideways) for a wall
 * reading. Near a 90° roof a camera bump can nudge `y` slightly past 0, so a small slack is allowed.
 */
export function portraitMatchesStep(gravity: Vec3, step: 'topUp' | 'topDown'): boolean {
  const mag = length(gravity);
  if (mag === 0) return false;
  const nx = gravity.x / mag;
  const ny = gravity.y / mag;
  const nz = gravity.z / mag;
  if (Math.abs(nx) >= 0.5) return false;
  // Near a horizontal roof/floor (|z| > 0.95), a camera bump can flip tiny y across 0.
  const slack = Math.abs(nz) > 0.95 ? 0.15 : 0;
  return step === 'topUp' ? ny < slack : ny > -slack;
}

/**
 * The wall's angle from two readings with the phone laid on it, once top up and once top down.
 * A camera bump tilts the phone by the same amount in opposite directions in the two, so the
 * mean cancels it — including at 90° roofs where `asin` alone would fold angles past 90°.
 */
export function wallAngle(topUp: Vec3, topDown: Vec3): number {
  const up = normalize(topUp);
  const down = normalize(topDown);
  // Real top-up / top-down readings have opposite y signs (or near-zero y on a 90° roof):
  // use atan2 so angles past 90° (e.g. 92° and 88° with a 2° bump) average cleanly to 90°.
  if (up.y <= 0.15 && down.y >= -0.15 && (up.y * down.y <= 0 || Math.abs(up.z) > 0.95)) {
    const a = Math.atan2(up.z, -up.y) * DEG;
    const b = Math.atan2(down.z, down.y) * DEG;
    return (a + b) / 2;
  }
  return (backElevation(topUp) + backElevation(topDown)) / 2;
}

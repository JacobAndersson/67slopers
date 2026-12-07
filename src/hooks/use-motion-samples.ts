import { DeviceMotion } from 'expo-sensors';
import { useCallback, useEffect, useRef, useState } from 'react';

import type { MotionSample } from '@/lib/wall-photos/types';

const INTERVAL_MS = 20;
const KEEP_MS = 4000;
const SHOW_EVERY_MS = 100;

/**
 * Listens to the phone's motion at 50 Hz while `active`, keeping the last few seconds of
 * samples on the JS clock (`performance.now()`) so a shutter press can be lined up with them.
 * `latest` re-renders at most ten times a second, for live readouts; `onTick` runs with it;
 * `onSample` runs at full 50 Hz (without re-rendering React) to drive Reanimated shared values.
 */
export function useMotionSamples(
  active: boolean,
  /** Called with the whole buffer on every readout tick (ten times a second). */
  onTick?: (samples: readonly MotionSample[], now: number) => void,
  /** Called on every 50 Hz sensor packet; ideal for updating Reanimated shared values. */
  onSample?: (sample: MotionSample) => void
) {
  const samples = useRef<MotionSample[]>([]);
  const tick = useRef(onTick);
  const sampleCb = useRef(onSample);
  useEffect(() => {
    tick.current = onTick;
    sampleCb.current = onSample;
  });
  const [latest, setLatest] = useState<MotionSample | null>(null);
  const [available, setAvailable] = useState<boolean | null>(null);

  const reset = useCallback(() => {
    samples.current = [];
  }, []);

  useEffect(() => {
    // Drop stale samples whenever sampling pauses or restarts so old readings never bleed in.
    samples.current = [];
    if (!active) return;
    let cancelled = false;
    let shownAt = 0;
    let subscription: { remove: () => void } | null = null;
    DeviceMotion.isAvailableAsync()
      .then((ok) => {
        if (cancelled) return;
        setAvailable(ok);
        if (!ok) return;
        DeviceMotion.setUpdateInterval(INTERVAL_MS);
        subscription = DeviceMotion.addListener((m) => {
          const g = m.accelerationIncludingGravity;
          if (!g || !Number.isFinite(g.x) || !Number.isFinite(g.y) || !Number.isFinite(g.z)) {
            return;
          }
          // Subtract linear hand acceleration when available to isolate fused gravity.
          const a = m.acceleration;
          const hasLinear =
            a && Number.isFinite(a.x) && Number.isFinite(a.y) && Number.isFinite(a.z);
          const gx = hasLinear ? g.x - a.x : g.x;
          const gy = hasLinear ? g.y - a.y : g.y;
          const gz = hasLinear ? g.z - a.z : g.z;
          const t = performance.now();
          const sample: MotionSample = {
            t,
            sensorT: typeof g.timestamp === 'number' ? g.timestamp : t / 1000,
            gravity: { x: gx, y: gy, z: gz },
            rotation: m.rotation
              ? { alpha: m.rotation.alpha, beta: m.rotation.beta, gamma: m.rotation.gamma }
              : null,
            rotationRate: m.rotationRate
              ? {
                  alpha: m.rotationRate.alpha,
                  beta: m.rotationRate.beta,
                  gamma: m.rotationRate.gamma,
                }
              : null,
            orientation: typeof m.orientation === 'number' ? m.orientation : 0,
          };
          const buffer = samples.current;
          buffer.push(sample);
          while (buffer.length && buffer[0].t < t - KEEP_MS) buffer.shift();
          sampleCb.current?.(sample);
          if (t - shownAt >= SHOW_EVERY_MS) {
            shownAt = t;
            setLatest(sample);
            tick.current?.(buffer, t);
          }
        });
      })
      .catch(() => {
        if (!cancelled) setAvailable(false);
      });
    return () => {
      cancelled = true;
      subscription?.remove();
    };
  }, [active]);

  return { samples, latest: active ? latest : null, available, reset };
}

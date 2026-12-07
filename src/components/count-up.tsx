import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'react-native-reanimated';

import { COUNT_MS, countUp } from '@/lib/count-up';

/**
 * A figure that counts up from 0 once, when it mounts, then shows its value as it changes. Render
 * it inside a Text. Nunito's figures are tabular, so the digits hold still while they count.
 * Reduced motion shows the value straight away.
 */
export function CountUp({
  value,
  format = String,
  delayMs = 0,
}: {
  value: number;
  format?: (value: number) => string;
  delayMs?: number;
}) {
  const reduced = useReducedMotion();
  // The count in flight; null once it has landed (or when starting at 0 with nothing to count).
  const [count, setCount] = useState<number | null>(reduced || value === 0 ? null : 0);
  const target = useRef(value);
  useEffect(() => {
    target.current = value;
  }, [value]);

  useEffect(() => {
    if (reduced || target.current === 0) return;
    let frame = 0;
    let start: number | null = null;
    let last = 0;
    const tick = (now: number) => {
      if (start === null) start = now + delayMs;
      const elapsed = now - start;
      if (elapsed >= 0) {
        const goal = target.current;
        const next = countUp(goal, elapsed);
        if (elapsed >= COUNT_MS || (goal > 0 && next >= goal)) {
          setCount(null);
          return;
        }
        // Only trigger a React render when the displayed integer actually changes.
        if (next !== last) {
          last = next;
          setCount(next);
        }
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [reduced, delayMs]);

  return format(reduced ? value : (count ?? value));
}

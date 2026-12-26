import { DOT } from '../copy';
import { GRIPS, type Exercise, type Hand, type StrengthSet } from './types';

const trim = (n: number) => String(Math.round(n * 100) / 100);

/** "42.5 kg", or for a bodyweight exercise "+10 kg", "BW", "−5 kg". */
export function formatKg(kg: number, bodyweight = false): string {
  if (!bodyweight) return `${trim(kg)} kg`;
  if (kg === 0) return 'BW';
  return `${kg > 0 ? '+' : '−'}${trim(Math.abs(kg))} kg`;
}

export const formatAmount = (amount: number, dose: Exercise['dose']) =>
  dose === 'seconds' ? `${trim(amount)} s` : `${trim(amount)} ${amount === 1 ? 'rep' : 'reps'}`;

export const HANDS: { value: Hand; label: string }[] = [
  { value: 'left', label: 'Left' },
  { value: 'right', label: 'Right' },
];

export const effortLabel = (effort: number) => (effort <= 5 ? '5 or less' : String(effort));

/** "Left · 20 mm · Half crimp": what makes a set comparable to another. */
export function variantLine(set: Pick<StrengthSet, 'hand' | 'grip' | 'edgeMm'>): string {
  return [
    set.hand === 'both' ? undefined : HANDS.find((h) => h.value === set.hand)?.label,
    set.edgeMm === undefined ? undefined : `${trim(set.edgeMm)} mm`,
    GRIPS.find((g) => g.value === set.grip)?.label,
  ]
    .filter(Boolean)
    .join(DOT);
}

/** "42.5 kg × 7 s". */
export const setLine = (set: StrengthSet, exercise: Exercise) =>
  `${formatKg(set.loadKg, exercise.bodyweight)} × ${formatAmount(set.amount, exercise.dose)}`;

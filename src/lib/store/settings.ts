import { normalizeLoad } from '../load';
import { DEFAULT_SETTINGS, type Settings } from './types';

/** Old or partial blobs must not erase new defaults, or overwrite an explicit false. */
export function normalizeSettings(value: unknown): Settings {
  const record = (value ?? {}) as Partial<Settings>;
  const bodyweight = normalizeLoad(record.bodyweight);
  return {
    sound: typeof record.sound === 'boolean' ? record.sound : DEFAULT_SETTINGS.sound,
    vibration:
      typeof record.vibration === 'boolean' ? record.vibration : DEFAULT_SETTINGS.vibration,
    countdown:
      typeof record.countdown === 'boolean' ? record.countdown : DEFAULT_SETTINGS.countdown,
    appearance:
      record.appearance === 'light' || record.appearance === 'dark'
        ? record.appearance
        : DEFAULT_SETTINGS.appearance,
    weightUnit: record.weightUnit === 'lb' ? 'lb' : DEFAULT_SETTINGS.weightUnit,
    ...(bodyweight && bodyweight.value > 0 ? { bodyweight } : {}),
  };
}

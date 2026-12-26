import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { StrengthData } from '../strength/export';
import { isoDay } from '../strength/sets';
import type { DayEntry, Exercise, ExerciseInput, StrengthSet } from '../strength/types';
import { newId } from './ids';

type StrengthState = StrengthData & {
  hydrated: boolean;
  addExercise: (input: ExerciseInput) => Exercise;
  /** Takes an exercise off the list. One with sets is archived, so its history survives. */
  removeExercise: (id: string) => void;
  restoreExercise: (id: string) => void;
  addSet: (input: Omit<StrengthSet, 'id' | 'at'>) => StrengthSet;
  deleteSet: (id: string) => void;
  /** Changes one day, creating it when needed. An undefined value clears the field. */
  setDay: (day: string, patch: Partial<Omit<DayEntry, 'day'>>) => void;
  setGoal: (goal: string) => void;
  restoreBackup: (data: StrengthData) => void;
  finishHydration: () => void;
};

export const strengthData = (s: StrengthData): StrengthData => ({
  exercises: s.exercises,
  sets: s.sets,
  days: s.days,
  goal: s.goal,
});

/** The strength log, under its own key so the launch path never reads it. */
export const useStrength = create<StrengthState>()(
  persist(
    (set) => ({
      exercises: [],
      sets: [],
      days: [],
      goal: '',
      hydrated: false,

      addExercise: (input) => {
        const exercise = { ...input, id: newId(), createdAt: new Date().toISOString() };
        set((s) => ({ exercises: [...s.exercises, exercise] }));
        return exercise;
      },
      removeExercise: (id) =>
        set((s) => ({
          exercises: s.sets.some((x) => x.exerciseId === id)
            ? s.exercises.map((e) => (e.id === id ? { ...e, archived: true } : e))
            : s.exercises.filter((e) => e.id !== id),
        })),
      restoreExercise: (id) =>
        set((s) => ({
          exercises: s.exercises.map((e) => (e.id === id ? { ...e, archived: false } : e)),
        })),

      addSet: (input) => {
        const entry = { ...input, id: newId(), at: new Date().toISOString() };
        set((s) => ({ sets: [entry, ...s.sets] }));
        return entry;
      },
      deleteSet: (id) => set((s) => ({ sets: s.sets.filter((x) => x.id !== id) })),

      setDay: (day, patch) =>
        set((s) => {
          const entry = { ...s.days.find((d) => d.day === day), ...patch, day };
          const days = [entry, ...s.days.filter((d) => d.day !== day)];
          if (patch.bodyweightKg === undefined) return { days };
          // Weighed after the first set, or corrected: the day's sets carry the day's weight.
          const { bodyweightKg } = patch;
          return {
            days,
            sets: s.sets.map((x) => (isoDay(x.at) === day ? { ...x, bodyweightKg } : x)),
          };
        }),

      setGoal: (goal) => set({ goal }),

      restoreBackup: (data) => set(strengthData(data)),
      finishHydration: () => set({ hydrated: true }),
    }),
    {
      name: 'strength',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => strengthData(s),
      onRehydrateStorage: (initialState) => (state) => {
        (state ?? initialState).finishHydration();
      },
    }
  )
);

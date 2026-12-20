import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { ActiveRun } from '../timer/checkpoint';
import type { BoardId } from '../boards/generated';
import { cloneSteps } from '../workout-steps';
import { newId } from './ids';
import { migrateStore } from './migrate';
import { makePresetWorkouts } from './presets';
import { normalizeSettings } from './settings';
import {
  DEFAULT_SETTINGS,
  type Draft,
  type Session,
  type Settings,
  type Workout,
  type WorkoutTimings,
} from './types';

type WorkoutInput = { name: string; description?: string } & WorkoutTimings;

type StoreState = {
  workouts: Workout[];
  sessions: Session[];
  /** True once presets have been seeded, so deleting them all does not bring them back. */
  seeded: boolean;
  /** True once persisted state has been read from disk (not persisted itself). */
  hydrated: boolean;
  /** True on the very first launch (presets were seeded just now); not persisted. Plays the first-run splash. */
  firstLaunch: boolean;
  /** An unsaved workout about to run (not persisted). */
  draft: Draft | null;
  /** An unfinished run picked up from its checkpoint, about to run (not persisted). */
  resume: ActiveRun | null;
  /** Sound and vibration on the timer; set once, remembered. */
  settings: Settings;
  /** Default for new builders only; saved workouts keep their own board. */
  preferredBoard?: BoardId;
  boardSetupDone: boolean;

  addWorkout: (input: WorkoutInput) => Workout;
  updateWorkout: (id: string, patch: Partial<WorkoutInput>) => void;
  deleteWorkout: (id: string) => void;
  /** Copies a workout as a new, non-preset entry named "<name> copy". */
  duplicateWorkout: (id: string) => Workout | undefined;
  addSession: (input: Omit<Session, 'id'>) => Session;
  /** The grade, note, load, bodyweight, or the workout a temporary run was saved as. */
  updateSession: (
    id: string,
    patch: Partial<
      Pick<Session, 'feel' | 'note' | 'workoutId' | 'workoutName' | 'load' | 'bodyweight'>
    >
  ) => void;
  deleteSession: (id: string) => void;
  setDraft: (draft: Draft | null) => void;
  setResume: (run: ActiveRun | null) => void;
  setSettings: (patch: Partial<Settings>) => void;
  setPreferredBoard: (board: BoardId | undefined) => void;
  /** Replaces persisted hangboard state from a validated local backup. */
  restoreBackup: (data: {
    workouts: Workout[];
    sessions: Session[];
    settings: Settings;
    preferredBoard?: BoardId;
    boardSetupDone: boolean;
  }) => void;
  finishHydration: () => void;
};

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      workouts: [],
      sessions: [],
      seeded: false,
      hydrated: false,
      firstLaunch: false,
      draft: null,
      resume: null,
      settings: DEFAULT_SETTINGS,
      preferredBoard: undefined,
      boardSetupDone: false,

      addWorkout: (input) => {
        const now = new Date().toISOString();
        const workout: Workout = {
          ...input,
          id: newId(),
          isPreset: false,
          createdAt: now,
          updatedAt: now,
        };
        set((s) => ({ workouts: [workout, ...s.workouts] }));
        return workout;
      },

      updateWorkout: (id, patch) =>
        set((s) => ({
          workouts: s.workouts.map((w) =>
            w.id === id ? { ...w, ...patch, updatedAt: new Date().toISOString() } : w
          ),
        })),

      deleteWorkout: (id) => set((s) => ({ workouts: s.workouts.filter((w) => w.id !== id) })),

      duplicateWorkout: (id) => {
        const source = get().workouts.find((w) => w.id === id);
        if (!source) return undefined;
        const now = new Date().toISOString();
        const copy: Workout = {
          ...source,
          steps: cloneSteps(source.steps),
          id: newId(),
          name: `${source.name} copy`,
          isPreset: false,
          createdAt: now,
          updatedAt: now,
        };
        set((s) => ({ workouts: [copy, ...s.workouts] }));
        return copy;
      },

      addSession: (input) => {
        // The bodyweight in Settings is written onto the session, so changing it later leaves
        // every session already logged, and its load score, as it was.
        const bodyweight = input.bodyweight ?? get().settings.bodyweight;
        const session: Session = { ...input, ...(bodyweight ? { bodyweight } : {}), id: newId() };
        set((s) => ({ sessions: [session, ...s.sessions] }));
        return session;
      },

      updateSession: (id, patch) =>
        set((s) => ({ sessions: s.sessions.map((x) => (x.id === id ? { ...x, ...patch } : x)) })),

      deleteSession: (id) => set((s) => ({ sessions: s.sessions.filter((x) => x.id !== id) })),

      setDraft: (draft) => set({ draft }),

      setResume: (resume) => set({ resume }),

      setSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),
      setPreferredBoard: (preferredBoard) => set({ preferredBoard, boardSetupDone: true }),
      restoreBackup: (data) =>
        set({
          workouts: data.workouts,
          sessions: data.sessions,
          settings: normalizeSettings(data.settings),
          preferredBoard: data.preferredBoard,
          boardSetupDone: data.boardSetupDone,
          seeded: true,
          draft: null,
          resume: null,
        }),

      finishHydration: () => {
        const { seeded, workouts } = get();
        if (!seeded && workouts.length === 0) {
          set({ workouts: makePresetWorkouts(), seeded: true, hydrated: true, firstLaunch: true });
        } else {
          set({ seeded: true, hydrated: true });
        }
      },
    }),
    {
      name: 'hangboard',
      version: 6,
      migrate: migrateStore,
      merge: (persisted, current) => {
        const saved = persisted as Partial<StoreState> | undefined;
        return { ...current, ...saved, settings: normalizeSettings(saved?.settings) };
      },
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({
        workouts: s.workouts,
        sessions: s.sessions,
        seeded: s.seeded,
        settings: s.settings,
        preferredBoard: s.preferredBoard,
        boardSetupDone: s.boardSetupDone,
      }),
      onRehydrateStorage: (initialState) => (state) => {
        (state ?? initialState).finishHydration();
      },
    }
  )
);

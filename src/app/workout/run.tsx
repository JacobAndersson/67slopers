import { useNavigation } from 'expo-router';
import { TimerIcon } from 'phosphor-react-native/src/icons/Timer';
import { useEffect, useState } from 'react';

import { MissingScreen } from '@/components/missing-screen';
import { Runner } from '@/components/runner';
import { useStore } from '@/lib/store/store';

/**
 * Runs a workout that is not opened from its saved entry: an unfinished run picked up from
 * its checkpoint, or the unsaved draft from the store (Start on the setup screen, "Do it
 * again" on a session).
 */
export default function RunDraftScreen() {
  const navigation = useNavigation();
  const setDraft = useStore((s) => s.setDraft);
  const setResume = useStore((s) => s.setResume);
  // Capture once on mount so React StrictMode double-effects or store clears never swap runs.
  const [initial] = useState(() => ({
    resume: useStore.getState().resume,
    draft: useStore.getState().draft,
  }));

  // Clear one-shot handoff state when leaving this screen so revisiting it never replays stale data.
  useEffect(() => {
    return navigation.addListener('beforeRemove', () => {
      setResume(null);
      setDraft(null);
    });
  }, [navigation, setDraft, setResume]);

  if (initial.resume) {
    return (
      <Runner
        timings={initial.resume.timings}
        name={initial.resume.name}
        workoutId={initial.resume.workoutId}
        saveNameDefault={initial.resume.saveNameDefault ?? ''}
        resume={initial.resume}
      />
    );
  }
  if (!initial.draft) {
    return (
      <MissingScreen
        icon={TimerIcon}
        slashed
        title={'No workout\nis loaded.'}
        body="Start a workout from Home or the workout builder."
      />
    );
  }
  const { draft } = initial;
  return (
    <Runner
      timings={draft.timings}
      name={draft.name?.trim() || 'Quick workout'}
      description={draft.description}
      workoutId={draft.workoutId}
      saveNameDefault={draft.saveNameDefault ?? draft.name ?? ''}
    />
  );
}

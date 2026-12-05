import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';

import { MissingWorkout } from '@/components/missing-workout';
import { Screen } from '@/components/screen';
import { TopBar } from '@/components/top-bar';
import { WorkoutForm } from '@/components/workout-form';
import { useStore } from '@/lib/store/store';

export default function EditWorkoutScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const workout = useStore((s) => s.workouts.find((w) => w.id === id));
  const updateWorkout = useStore((s) => s.updateWorkout);
  const deleteWorkout = useStore((s) => s.deleteWorkout);
  const [deleting, setDeleting] = useState(false);

  if (!workout) {
    if (deleting) return <Screen header={<TopBar />} />;
    return <MissingWorkout />;
  }

  return (
    <WorkoutForm
      initial={workout}
      submitLabel="Save changes"
      onSubmit={(values) => {
        updateWorkout(workout.id, values);
        router.dismissTo(`/workout/${workout.id}`);
      }}
      onDelete={() => {
        setDeleting(true);
        deleteWorkout(workout.id);
        router.dismissTo('/');
      }}
    />
  );
}

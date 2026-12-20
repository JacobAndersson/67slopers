import { useState } from 'react';

import { Field } from '@/components/field';
import { Sheet } from '@/components/sheet';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { convertWeight, parseBodyweightInput } from '@/lib/load';
import { useStore } from '@/lib/store/store';

type BodyweightSheetProps = { open: boolean; onClose: () => void };

/**
 * Settings › Bodyweight: one number, in the unit chosen under Weight. Each session written from
 * then on carries it; sessions already logged keep the weight they were logged with.
 */
export function BodyweightSheet({ open, onClose }: BodyweightSheetProps) {
  const unit = useStore((s) => s.settings.weightUnit);
  const bodyweight = useStore((s) => s.settings.bodyweight);
  const setSettings = useStore((s) => s.setSettings);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Start from the stored weight each time the sheet opens.
  const [wasOpen, setWasOpen] = useState(false);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setDraft(bodyweight ? String(convertWeight(bodyweight.value, bodyweight.unit, unit)) : '');
      setError(null);
    }
  }

  const save = () => {
    const trimmed = draft.trim();
    const parsed = trimmed ? parseBodyweightInput(trimmed, unit) : undefined;
    if (parsed === null) {
      setError('Enter your weight as a number');
      return;
    }
    setSettings({ bodyweight: parsed });
    onClose();
  };

  return (
    <Sheet open={open} onClose={onClose} title="Bodyweight">
      <Field
        label={`Your weight in ${unit}`}
        value={draft}
        onChangeText={(text) => {
          setDraft(text);
          setError(null);
        }}
        keyboardType="decimal-pad"
        placeholder={unit}
        autoFocus
        selectTextOnFocus
        returnKeyType="done"
        onSubmitEditing={save}
        error={error}
        hint="Saved with each session from now on, so added weight counts in your finger load. Sessions already logged keep theirs. Leave empty to clear."
      />
      <Button size="lg" onPress={save}>
        <Text>Save</Text>
      </Button>
    </Sheet>
  );
}

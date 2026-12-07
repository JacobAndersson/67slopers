import { MinusIcon } from 'phosphor-react-native/src/icons/Minus';
import { PlusIcon } from 'phosphor-react-native/src/icons/Plus';
import { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';

import { ScalePressable } from '@/components/scale-pressable';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import {
  formatLoad,
  formatWeight,
  parseBodyweightInput,
  parseLoadInput,
  stepLoad,
} from '@/lib/load';
import type { Load, WeightUnit } from '@/lib/store/types';
import { useAppTheme } from '@/lib/use-theme';
import { cn } from '@/lib/utils';

type LoadPickerProps = {
  value?: Load;
  onChange: (load: Load | undefined) => void;
  bodyweight?: Load;
  onBodyweightChange?: (bw: Load | undefined) => void;
  /** Remembered bodyweight from an earlier session, offered as a one-tap prefill. */
  suggestedBodyweight?: Load;
  unit: WeightUnit;
  /** Shown as a quiet caption under the pill (e.g. "Remembered from last time"). */
  hint?: string;
};

/**
 * Added weight (+) or assistance (−) on one 64 pt Rivet stepper pill, plus an optional bodyweight
 * snapshot row below. Tap − or + to step by 2.5 kg / 5 lb, or tap the center to type any exact
 * value (including "0" for bodyweight).
 */
export function LoadPicker({
  value,
  onChange,
  bodyweight,
  onBodyweightChange,
  suggestedBodyweight,
  unit,
  hint,
}: LoadPickerProps) {
  const { theme } = useAppTheme();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const [editingBw, setEditingBw] = useState(false);
  const [bwDraft, setBwDraft] = useState('');

  const beginEdit = () => {
    setDraft(value ? String(value.value) : '0');
    setEditing(true);
  };
  const commit = () => {
    const trimmed = draft.trim();
    if (!trimmed) {
      onChange(undefined);
    } else {
      const parsed = parseLoadInput(trimmed, unit);
      if (parsed) onChange(parsed);
    }
    setEditing(false);
  };

  const beginBwEdit = () => {
    const seed = bodyweight ?? suggestedBodyweight;
    setBwDraft(seed ? String(seed.value) : '');
    setEditingBw(true);
  };
  const commitBw = () => {
    const trimmed = bwDraft.trim();
    if (!trimmed) {
      onBodyweightChange?.(undefined);
    } else {
      const parsed = parseBodyweightInput(trimmed, unit);
      if (parsed) onBodyweightChange?.(parsed);
    }
    setEditingBw(false);
  };

  return (
    <View className="gap-2">
      <View className="h-16 flex-row items-center justify-between rounded-full border border-line-strong bg-surface px-1.5">
        <ScalePressable
          disabled={editing}
          onPress={() => onChange(stepLoad(value, -1, unit))}
          accessibilityRole="button"
          accessibilityLabel="Decrease load"
          className={cn(
            'size-[52px] items-center justify-center rounded-full border-[1.5px] border-text',
            editing && 'opacity-30'
          )}>
          <Icon as={MinusIcon} size={22} weight="bold" />
        </ScalePressable>

        {editing ? (
          <TextInput
            className="type-num h-12 min-w-28 rounded-input border-[1.5px] border-text bg-surface px-3 text-center text-[24px] text-text"
            cursorColor={theme.text}
            selectionColor={theme.text}
            value={draft}
            onChangeText={setDraft}
            keyboardType="numbers-and-punctuation"
            placeholder="0"
            placeholderTextColor={theme.muted2}
            autoFocus
            selectTextOnFocus
            returnKeyType="done"
            onSubmitEditing={commit}
            onBlur={commit}
            accessibilityLabel={`Load in ${unit}`}
          />
        ) : (
          <ScalePressable
            onPress={beginEdit}
            accessibilityRole="button"
            accessibilityLabel={
              value ? `Load ${formatLoad(value, unit)}` : 'Log load, tap to enter'
            }
            accessibilityHint="Type a value or tap plus and minus"
            className="h-12 min-w-24 flex-1 items-center justify-center rounded-full">
            <Text
              className={cn(value ? 'type-num text-[24px] leading-[28px]' : 'type-sub text-muted')}>
              {value ? formatLoad(value, unit) : 'Tap to log'}
            </Text>
          </ScalePressable>
        )}

        <ScalePressable
          disabled={editing}
          onPress={() => onChange(stepLoad(value, 1, unit))}
          accessibilityRole="button"
          accessibilityLabel="Increase load"
          className={cn(
            'size-[52px] items-center justify-center rounded-full border-[1.5px] border-text',
            editing && 'opacity-30'
          )}>
          <Icon as={PlusIcon} size={22} weight="bold" />
        </ScalePressable>
      </View>

      <View className="flex-row flex-wrap items-center justify-between gap-2 px-1">
        <View className="flex-row items-center gap-3">
          {value ? (
            <>
              {value.value !== 0 ? (
                <Pressable
                  onPress={() => onChange({ value: 0, unit })}
                  hitSlop={10}
                  accessibilityRole="button">
                  <Text className="type-caption text-muted">Bodyweight</Text>
                </Pressable>
              ) : null}
              <Pressable
                onPress={() => onChange(undefined)}
                hitSlop={10}
                accessibilityRole="button">
                <Text className="type-caption text-muted">Clear</Text>
              </Pressable>
            </>
          ) : (
            <Pressable
              onPress={() => onChange({ value: 0, unit })}
              hitSlop={10}
              accessibilityRole="button">
              <Text className="type-caption text-muted">Set bodyweight (BW)</Text>
            </Pressable>
          )}
        </View>

        {onBodyweightChange ? (
          editingBw ? (
            <View className="flex-row items-center gap-1.5">
              <Text className="type-caption text-muted">BW</Text>
              <TextInput
                className="type-caption h-8 min-w-16 rounded-lg border border-text bg-surface px-2 text-center text-text"
                cursorColor={theme.text}
                selectionColor={theme.text}
                value={bwDraft}
                onChangeText={setBwDraft}
                keyboardType="decimal-pad"
                placeholder={unit}
                placeholderTextColor={theme.muted2}
                autoFocus
                selectTextOnFocus
                returnKeyType="done"
                onSubmitEditing={commitBw}
                onBlur={commitBw}
                accessibilityLabel={`Bodyweight in ${unit}`}
              />
            </View>
          ) : (
            <Pressable onPress={beginBwEdit} hitSlop={10} accessibilityRole="button">
              <Text className="type-caption text-muted">
                {bodyweight ? `BW ${formatWeight(bodyweight, unit)}` : '+ Bodyweight'}
              </Text>
            </Pressable>
          )
        ) : null}
      </View>

      {hint ? <Text className="type-caption px-1 text-muted">{hint}</Text> : null}
    </View>
  );
}

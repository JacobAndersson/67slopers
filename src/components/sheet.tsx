import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  View,
  useWindowDimensions,
} from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from '@/components/ui/text';
import { EASE_OUT, REDUCED_FADE, SPRING_SETTLE } from '@/lib/motion';
import { PALETTE } from '@/lib/theme';

const CLOSE_MS = 200;
/** A flick this fast (px/s) closes the sheet however far it has travelled. */
const FLICK = 500;

type SheetProps = {
  open: boolean;
  onClose: () => void;
  title?: string;
  /** A text action beside the title, such as "Reset". */
  action?: { label: string; onPress: () => void };
  children: ReactNode;
};

/**
 * A bottom sheet over the current screen. It slides up by its own height and leaves the way
 * it came; tapping the dimmed area or dragging it down closes it. A drag let go short of closing
 * springs back, and one that closes it carries on at the speed of the finger, both on
 * SPRING_SETTLE. Reduced motion fades it.
 */
export function Sheet({ open, onClose, title, action, children }: SheetProps) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const reducedMotion = useReducedMotion();
  // Stays mounted while the closing animation plays.
  const [mounted, setMounted] = useState(open);
  const shown = useSharedValue(0);
  const drag = useSharedValue(0);
  // How fast (px/s) the finger was going when a drag closed the sheet; 0 for any other close.
  const release = useSharedValue(0);

  // Whether the Modal's window is on screen. It appears a frame or more after `open` turns true,
  // so the sheet rises from onShow: started any earlier, the rise would play before it is seen.
  const showing = useRef(false);
  const unmount = useCallback(() => {
    showing.current = false;
    setMounted(false);
  }, []);
  if (open && !mounted) setMounted(true);

  const enter = useCallback(() => {
    drag.set(0);
    release.set(0);
    // Rivet's lift: the sheet rises on the 380/32 spring; reduced motion is a short crossfade.
    shown.set(
      reducedMotion
        ? withTiming(1, REDUCED_FADE)
        : withSpring(1, { ...SPRING_SETTLE, overshootClamping: true })
    );
  }, [drag, release, shown, reducedMotion]);

  useEffect(() => {
    if (open) {
      // Reopened while it was still closing: the window never left, so no onShow comes.
      if (showing.current) enter();
    } else {
      const done = (finished?: boolean) => {
        'worklet';
        if (finished) scheduleOnRN(unmount);
      };
      const velocity = release.get();
      if (velocity > 0 && !reducedMotion) {
        // `shown` runs 1 → 0 over the window height, so the finger's px/s become -v / height.
        const spring = { ...SPRING_SETTLE, velocity: -velocity / height, overshootClamping: true };
        shown.set(withSpring(0, spring, done));
      } else {
        const fade = reducedMotion ? REDUCED_FADE : { duration: CLOSE_MS, easing: EASE_OUT };
        shown.set(withTiming(0, fade, done));
      }
    }
  }, [open, enter, shown, release, height, unmount, reducedMotion]);

  const pan = Gesture.Pan()
    .enabled(!reducedMotion)
    .activeOffsetY(8)
    .onChange((event) => {
      drag.set(Math.max(0, drag.get() + event.changeY));
    })
    .onEnd((event) => {
      if (drag.get() > 120 || event.velocityY > FLICK) {
        release.set(Math.max(1, event.velocityY));
        scheduleOnRN(onClose);
      } else {
        // Clamped: past its rest the sheet would lift off the bottom edge.
        const spring = { ...SPRING_SETTLE, velocity: event.velocityY, overshootClamping: true };
        drag.set(withSpring(0, spring));
      }
    });

  const scrim = useAnimatedStyle(() => ({ opacity: shown.get() }));
  const panel = useAnimatedStyle(() => ({
    opacity: reducedMotion ? shown.get() : 1,
    transform: [{ translateY: reducedMotion ? 0 : (1 - shown.get()) * height + drag.get() }],
  }));

  if (!mounted) return null;

  return (
    <Modal
      visible={mounted}
      transparent
      animationType="none"
      onRequestClose={onClose}
      onShow={() => {
        showing.current = true;
        if (open) enter();
      }}
      statusBarTranslucent
      navigationBarTranslucent>
      {/* A modal is its own native root, so gestures need their own root view inside it. */}
      <GestureHandlerRootView style={{ flex: 1 }}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          className="flex-1 justify-end">
          <Animated.View className="absolute inset-0 bg-scrim" style={scrim}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close"
              onPress={onClose}
              className="flex-1"
            />
          </Animated.View>
          <Animated.View
            className="w-full max-w-3xl self-center rounded-t-card border border-b-0 border-line bg-surface px-6"
            style={[
              {
                maxHeight: Math.round(height * 0.88),
                paddingBottom: Math.max(insets.bottom, 24) + 28,
                shadowColor: PALETTE.nightDeep,
                shadowOpacity: 0.18,
                shadowRadius: 20,
                shadowOffset: { width: 0, height: -8 },
                elevation: 24,
              },
              panel,
            ]}>
            <GestureDetector gesture={pan}>
              <View className="gap-3 pb-4 pt-3">
                <View className="h-[5px] w-11 self-center rounded-full bg-line-strong" />
                {title ? (
                  <View className="flex-row items-center justify-between pt-1">
                    <Text className="type-title" role="heading">
                      {title}
                    </Text>
                    {action ? (
                      <Pressable onPress={action.onPress} hitSlop={14} accessibilityRole="button">
                        <Text className="type-body-b">{action.label}</Text>
                      </Pressable>
                    ) : null}
                  </View>
                ) : null}
              </View>
            </GestureDetector>
            <ScrollView
              bounces={false}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerClassName="gap-5">
              {children}
            </ScrollView>
          </Animated.View>
        </KeyboardAvoidingView>
      </GestureHandlerRootView>
    </Modal>
  );
}

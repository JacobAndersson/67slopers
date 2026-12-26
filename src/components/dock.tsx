import { TabTrigger, type TabTriggerSlotProps } from 'expo-router/ui';
import type { Icon as PhosphorIcon } from 'phosphor-react-native';
import { BarbellIcon } from 'phosphor-react-native/src/icons/Barbell';
import { CalendarBlankIcon } from 'phosphor-react-native/src/icons/CalendarBlank';
import { GearSixIcon } from 'phosphor-react-native/src/icons/GearSix';
import { HouseIcon } from 'phosphor-react-native/src/icons/House';
import { useCallback, useEffect, useId, useRef } from 'react';
import { Pressable, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { BoardSprayIcon, HangboardIcon } from '@/components/training-icons';
import { Icon } from '@/components/ui/icon';
import { useLights } from '@/lib/moonboard/lights';
import { SPRING_SETTLE } from '@/lib/motion';
import { PALETTE } from '@/lib/theme';
import { useAppTheme } from '@/lib/use-theme';

const WIDTH = 336;
const HEIGHT = 64;
const PAD = 8;
const SLOT = (WIDTH - PAD * 2) / 6;
const TILE = { width: SLOT - 4, height: HEIGHT - 16 };

export const DOCK_TABS = [
  { name: 'home', href: '/', label: 'Home', icon: HouseIcon },
  { name: 'hang', href: '/hang', label: 'Hang', icon: HangboardIcon },
  { name: 'strength', href: '/strength', label: 'Strength', icon: BarbellIcon },
  { name: 'climb', href: '/climb', label: 'Climb', icon: BoardSprayIcon },
  { name: 'log', href: '/log', label: 'Log', icon: CalendarBlankIcon },
  { name: 'settings', href: '/settings', label: 'Settings', icon: GearSixIcon },
] as const;

const offsetOf = (index: number) => PAD + index * SLOT + 2;

const dockBottom = (inset: number) => Math.max(inset, 16) + 8;

type DockItemProps = TabTriggerSlotProps & {
  index: number;
  icon: PhosphorIcon;
  label: string;
  badge?: boolean;
  onActive: (index: number) => void;
};

function DockItem({ index, icon, label, badge, onActive, isFocused, ...props }: DockItemProps) {
  useEffect(() => {
    if (isFocused) onActive(index);
  }, [isFocused, index, onActive]);
  return (
    <Pressable
      {...props}
      accessibilityRole="tab"
      accessibilityLabel={label}
      accessibilityState={{ selected: !!isFocused }}
      className="items-center justify-center active:opacity-70"
      style={{ width: SLOT, height: HEIGHT }}>
      <Icon
        as={icon}
        size={26}
        weight={isFocused ? 'fill' : 'regular'}
        className={isFocused ? 'text-dock-fg' : 'text-dock-dim'}
      />
      {badge ? (
        <View
          className="absolute size-[7px] rounded-full bg-dock-fg"
          style={{ top: 15, left: SLOT / 2 + 9 }}
        />
      ) : null}
    </Pressable>
  );
}

/**
 * The floating Ink dock (design/rivet/app/ui.py `dock`): six places as icons, the active one on
 * a lighter tile with its Fill icon. The tile glides between places on the Rivet spring. Content
 * scrolls underneath and fades into the canvas before it reaches the bar.
 */
export function Dock() {
  const { theme } = useAppTheme();
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();
  const gradientId = useId();
  const x = useSharedValue(offsetOf(0));
  const positioned = useRef(false);
  const lit = useLights((s) => s.status === 'connected');
  const tile = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }] }));
  const bottom = dockBottom(insets.bottom);
  const onActive = useCallback(
    (index: number) => {
      const target = offsetOf(index);
      if (!positioned.current || reducedMotion) {
        positioned.current = true;
        x.set(target);
      } else {
        x.set(withSpring(target, SPRING_SETTLE));
      }
    },
    [reducedMotion, x]
  );

  return (
    <View pointerEvents="box-none" className="absolute inset-x-0 bottom-0 items-center">
      <View
        pointerEvents="none"
        className="absolute inset-x-0 bottom-0"
        style={{ height: bottom + HEIGHT + 48 }}>
        <Svg width="100%" height="100%">
          <Defs>
            <LinearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={theme.canvas} stopOpacity={0} />
              <Stop offset="0.55" stopColor={theme.canvas} stopOpacity={0.94} />
              <Stop offset="1" stopColor={theme.canvas} stopOpacity={1} />
            </LinearGradient>
          </Defs>
          <Rect width="100%" height="100%" fill={`url(#${gradientId})`} />
        </Svg>
      </View>
      <View
        accessibilityRole="tablist"
        className="flex-row items-center rounded-full bg-dock"
        style={{
          width: WIDTH,
          height: HEIGHT,
          paddingHorizontal: PAD,
          marginBottom: bottom,
          shadowColor: PALETTE.nightDeep,
          shadowOpacity: 0.22,
          shadowRadius: 15,
          shadowOffset: { width: 0, height: 10 },
          elevation: 12,
        }}>
        <Animated.View
          pointerEvents="none"
          className="absolute rounded-full bg-selected-tile"
          style={[{ ...TILE, top: 8, left: 0 }, tile]}
        />
        {DOCK_TABS.map((tab, index) => (
          <TabTrigger key={tab.name} name={tab.name} asChild>
            <DockItem
              index={index}
              icon={tab.icon}
              label={tab.label}
              badge={tab.name === 'climb' && lit}
              onActive={onActive}
            />
          </TabTrigger>
        ))}
      </View>
    </View>
  );
}

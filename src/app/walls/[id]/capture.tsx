import Constants from 'expo-constants';
import * as Device from 'expo-device';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { CameraIcon } from 'phosphor-react-native/src/icons/Camera';
import { CameraSlashIcon } from 'phosphor-react-native/src/icons/CameraSlash';
import { MountainsIcon } from 'phosphor-react-native/src/icons/Mountains';
import { XIcon } from 'phosphor-react-native/src/icons/X';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Linking, Platform, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MissingScreen } from '@/components/missing-screen';
import { ScalePressable } from '@/components/scale-pressable';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { useMotionSamples } from '@/hooks/use-motion-samples';
import { DOT, plural } from '@/lib/copy';
import { EASE_OUT } from '@/lib/motion';
import { backElevation, horizonTilt, spread } from '@/lib/wall-photos/geometry';
import {
  PRESS_WINDOW_MS,
  formatAngle,
  newId,
  photoMeta,
  samplesBetween,
} from '@/lib/wall-photos/meta';
import { getWall, listPhotos, savePhoto } from '@/lib/wall-photos/storage';
import type { Wall } from '@/lib/wall-photos/types';

const SHUTTER = 76;

/**
 * Photographs a wall for the training data (Night in both modes, like the scanner). Every
 * press saves the full-size 4:3 photo with a sidecar of gravity around the shutter, the camera's
 * EXIF and the phone, so the angle can later be worked out from the picture alone.
 */
export default function CaptureScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [permission, requestPermission, getPermission] = useCameraPermissions();
  const [wall, setWall] = useState<Wall | null>(() => getWall(id));
  const [focused, setFocused] = useState(true);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [photos, setPhotos] = useState(() => listPhotos(id));
  const [failed, setFailed] = useState(false);
  const [liveSpread, setLiveSpread] = useState<number | null>(null);
  const camera = useRef<CameraView>(null);
  const busyRef = useRef(false);
  const mounted = useRef(true);
  const reducedMotion = useReducedMotion();
  const tiltDeg = useSharedValue(0);
  const levelOpacity = useSharedValue(0.45);

  const { samples, latest } = useMotionSamples(
    focused && !!wall && Platform.OS !== 'web',
    (buffer, now) => {
      const recent = samplesBetween(buffer, now - PRESS_WINDOW_MS, now);
      setLiveSpread(recent.length >= 2 ? spread(recent.map((s) => s.gravity)) : null);
    },
    (sample) => {
      const nextTilt = horizonTilt(sample.gravity);
      tiltDeg.set(
        reducedMotion ? -nextTilt : withTiming(-nextTilt, { duration: 50, easing: EASE_OUT })
      );
      levelOpacity.set(Math.abs(nextTilt) < 1 ? 1 : 0.45);
    }
  );

  const horizonStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${tiltDeg.get()}deg` }],
    opacity: levelOpacity.get(),
  }));

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  useFocusEffect(
    useCallback(() => {
      setFocused(true);
      setWall(getWall(id));
      setPhotos(listPhotos(id));
      return () => {
        setFocused(false);
        setReady(false);
      };
    }, [id])
  );

  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') void getPermission();
    });
    return () => sub.remove();
  }, [getPermission]);

  if (Platform.OS === 'web') {
    return (
      <MissingScreen
        icon={CameraSlashIcon}
        title={'Use Rivet on\nyour phone.'}
        body="Wall photos need the phone's camera and motion sensors."
      />
    );
  }

  if (!wall) {
    return (
      <MissingScreen
        icon={MountainsIcon}
        title="This wall is gone."
        body="It was deleted, with its photos."
        action="Back to wall photos"
        onAction={() => (router.canGoBack() ? router.back() : router.replace('/walls'))}
      />
    );
  }

  const granted = !!permission?.granted;
  const blocked = permission !== null && !permission.granted && !permission.canAskAgain;

  const onShoot = async () => {
    const currentWall = getWall(id);
    if (!camera.current || busyRef.current || !currentWall) return;
    busyRef.current = true;
    setBusy(true);
    setFailed(false);
    const pressedAt = performance.now();
    const takenAt = new Date();
    // Snapshot pre-shutter samples now so slow low-light capture never evicts them from the ring buffer.
    const preSamples = [...samples.current];
    const lastPreT = preSamples.at(-1)?.t ?? -Infinity;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    try {
      const picture = await camera.current.takePictureAsync({ quality: 1, exif: true });
      const savedAt = performance.now();
      const mergedSamples = [
        ...preSamples,
        ...samples.current.filter((sample) => sample.t > lastPreT),
      ];
      const photoId = newId(takenAt.getTime());
      const stored = savePhoto(
        picture.uri,
        photoMeta({
          id: photoId,
          wall: currentWall,
          takenAt,
          file: `${photoId}.jpg`,
          image: { width: picture.width, height: picture.height },
          exif: (picture.exif as Record<string, unknown> | undefined) ?? null,
          device: {
            platform: Platform.OS,
            osName: Device.osName,
            osVersion: Device.osVersion,
            brand: Device.brand,
            manufacturer: Device.manufacturer,
            modelName: Device.modelName,
            modelId: Device.modelId ?? null,
          },
          appVersion: Constants.expoConfig?.version ?? null,
          pictureSize: null,
          zoom: 0,
          pressedAt,
          savedAt,
          samples: mergedSamples,
        })
      );
      if (mounted.current) setPhotos((list) => [stored, ...list]);
    } catch {
      if (mounted.current) setFailed(true);
    } finally {
      busyRef.current = false;
      if (mounted.current) setBusy(false);
    }
  };

  const elevation = latest ? backElevation(latest.gravity) : null;
  const tilt = latest ? horizonTilt(latest.gravity) : null;
  const unsteady = liveSpread !== null && liveSpread > 0.5;

  return (
    <View className="flex-1 bg-night-deep">
      <StatusBar style="light" />
      {granted && focused ? (
        <CameraView
          ref={camera}
          style={{ position: 'absolute', inset: 0 }}
          facing="back"
          zoom={0}
          // Full 4:3 sensor photo on both iOS (default .photo preset) and Android (4:3 highest available).
          ratio="4:3"
          onCameraReady={() => setReady(true)}
          animateShutter
        />
      ) : null}

      <View
        className="flex-row items-center justify-between bg-night/80 pb-3 pl-6 pr-5"
        style={{ paddingTop: insets.top + 6 }}>
        <View className="flex-1">
          <Text className="type-title text-snow" role="heading" numberOfLines={1}>
            {wall.name}
          </Text>
          <Text className="type-caption text-night-300">{plural(photos.length, 'photo')}</Text>
        </View>
        <ScalePressable
          accessibilityRole="button"
          accessibilityLabel="Done"
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/walls'))}
          className="size-12 items-center justify-center rounded-full bg-night">
          <Icon as={XIcon} size={22} className="text-snow" />
        </ScalePressable>
      </View>

      {granted ? (
        <>
          {/* The horizon: fixed outer ticks + a 50 Hz bar that goes solid when level. */}
          {tilt !== null ? (
            <View
              pointerEvents="none"
              className="absolute flex-row items-center self-center"
              style={{ top: '50%', marginTop: -2 }}>
              <View className="h-[2px] w-4 rounded-full bg-snow/40" />
              <Animated.View
                className="mx-3 h-[3px] w-[140px] rounded-full bg-snow"
                style={horizonStyle}
              />
              <View className="h-[2px] w-4 rounded-full bg-snow/40" />
            </View>
          ) : null}

          <View
            className="absolute inset-x-6 items-center gap-1 rounded-3xl bg-night/80 px-5 py-3"
            style={{ bottom: insets.bottom + 150 }}
            accessibilityLiveRegion="polite">
            <Text className="type-sub text-center text-snow">
              {failed
                ? 'That photo didn’t save. Try again.'
                : 'Fill the frame with the wall. Shoot from a few spots: straight on, from the sides, closer and further.'}
            </Text>
            {elevation !== null ? (
              <Text className="type-caption text-night-300">
                {[
                  `Camera ${formatAngle(Math.abs(elevation))} ${elevation < 0 ? 'down' : 'up'}`,
                  `tilt ${formatAngle(tilt ?? 0, 1)}`,
                  unsteady ? 'hold still' : liveSpread !== null ? 'steady' : null,
                ]
                  .filter(Boolean)
                  .join(DOT)}
              </Text>
            ) : null}
          </View>

          <View
            className="absolute inset-x-0 flex-row items-center justify-between px-8"
            style={{ bottom: insets.bottom + 40 }}>
            <View className="size-14 overflow-hidden rounded-2xl bg-night">
              {photos[0] ? (
                <Image source={{ uri: photos[0].uri }} style={{ flex: 1 }} contentFit="cover" />
              ) : null}
            </View>
            <ScalePressable
              accessibilityRole="button"
              accessibilityLabel="Take photo"
              disabled={!ready || busy}
              onPress={onShoot}
              className="items-center justify-center rounded-full border-4 border-snow"
              style={{ width: SHUTTER, height: SHUTTER, opacity: ready && !busy ? 1 : 0.5 }}>
              <View className="size-[60px] rounded-full bg-snow" />
            </ScalePressable>
            <View className="size-14" />
          </View>
        </>
      ) : permission === null ? null : (
        <View className="mx-6 mt-28 items-center rounded-[32px] bg-night px-6 pb-7 pt-9">
          <View className="size-20 items-center justify-center rounded-[26px] bg-night-500">
            <Icon as={blocked ? CameraSlashIcon : CameraIcon} size={36} className="text-snow" />
          </View>
          <Text className="type-title mt-6 text-center text-snow">
            {blocked ? 'The camera is off' : 'Allow the camera'}
          </Text>
          <Text className="type-sub mt-2 text-center text-night-300">
            {blocked
              ? 'Turn it on for Rivet in Settings to photograph walls.'
              : 'Photos stay on this phone until you copy them off.'}
          </Text>
          <ScalePressable
            accessibilityRole="button"
            onPress={blocked ? () => Linking.openSettings().catch(() => {}) : requestPermission}
            className="mt-14 h-16 w-full items-center justify-center rounded-full bg-snow">
            <Text className="type-body-b text-lg text-night">
              {blocked ? 'Open Settings' : 'Allow camera'}
            </Text>
          </ScalePressable>
        </View>
      )}
    </View>
  );
}

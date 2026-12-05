import { useKeepAwake } from 'expo-keep-awake';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { MountainsIcon } from 'phosphor-react-native/src/icons/Mountains';
import { XIcon } from 'phosphor-react-native/src/icons/X';
import { useMemo } from 'react';
import { ScrollView, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { IconButton } from '@/components/icon-button';
import { MissingScreen } from '@/components/missing-screen';
import { QrCode } from '@/components/qr-code';
import { Screen } from '@/components/screen';
import { TopBar } from '@/components/top-bar';
import { Text } from '@/components/ui/text';
import { DOT } from '@/lib/copy';
import { getLayout, parseBoardKey } from '@/lib/moonboard/boards';
import { gradeLabel } from '@/lib/moonboard/grades';
import { displayName } from '@/lib/moonboard/names';
import { encodeProblemCode } from '@/lib/moonboard/problem-code';
import { useClimb } from '@/lib/store/climb';

/**
 * An own problem as a QR code to scan into another Rivet (design: share-share-problem): name,
 * grade and board, the code on a white card, how to scan it. Works offline; the screen stays
 * awake while it is open.
 */
export default function ShareProblemScreen() {
  useKeepAwake();
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const hydrated = useClimb((s) => s.hydrated);
  const problem = useClimb((s) => s.custom.find((p) => p.id === id));
  const scale = useClimb((s) => s.gradeScale);
  const code = useMemo(() => {
    if (!problem) return null;
    try {
      return encodeProblemCode(problem);
    } catch {
      return null;
    }
  }, [problem]);
  const size = Math.max(180, Math.min(width - 104, height * 0.42, 420));
  const where = problem ? parseBoardKey(problem.board) : null;

  if (!hydrated) return <Screen header={<TopBar left="close" />} />;
  if (!problem || !code || !where) {
    return (
      <MissingScreen
        icon={MountainsIcon}
        slashed
        title={'This problem is\nno longer here.'}
        body="It was deleted from your board."
      />
    );
  }

  return (
    <View className="flex-1 bg-canvas" style={{ paddingTop: insets.top + 6 }}>
      <View className="flex-row justify-end px-6">
        <IconButton
          icon={XIcon}
          label="Close"
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/climb'))}
        />
      </View>
      <ScrollView
        contentContainerClassName="flex-grow items-center px-6 pt-10"
        contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}>
        <Text className="type-large text-center" role="heading" numberOfLines={2}>
          {displayName(problem.name)}
        </Text>
        <Text className="type-sub mt-2 text-center text-muted">
          {`${gradeLabel(problem.grade, scale)}${DOT}${getLayout(where.layout).name}${DOT}${where.angle}°`}
        </Text>
        <View className="mt-8">
          <QrCode value={code} size={size} label={`QR code of ${problem.name}`} />
        </View>
        <Text className="type-sub mt-8 text-center text-muted">
          Open Rivet on the other phone and scan.{'\n'}No internet needed on either.
        </Text>
        <Text className="type-caption mt-4 text-center text-muted">
          The screen stays bright while this is open.
        </Text>
      </ScrollView>
    </View>
  );
}

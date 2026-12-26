import { DownloadSimpleIcon } from 'phosphor-react-native/src/icons/DownloadSimple';
import { ShareNetworkIcon } from 'phosphor-react-native/src/icons/ShareNetwork';
import { useState } from 'react';
import { Platform, Share } from 'react-native';

import { Field } from '@/components/field';
import { Screen } from '@/components/screen';
import { LargeTitle } from '@/components/section-header';
import { Segmented } from '@/components/segmented';
import { SettingGroup, SettingRow } from '@/components/setting-row';
import { TopBar } from '@/components/top-bar';
import { Text } from '@/components/ui/text';
import { saveTextFile } from '@/lib/backup-io';
import { useStore } from '@/lib/store/store';
import { strengthData, useStrength } from '@/lib/store/strength';
import { strengthExport } from '@/lib/strength/export';
import { isoDay } from '@/lib/strength/sets';

type Range = '4' | '12' | 'all';

/** Everything logged as one text that explains itself, handed over by the share sheet or a file. */
export default function StrengthExportScreen() {
  const goal = useStrength((s) => s.goal);
  const setGoal = useStrength((s) => s.setGoal);
  const [range, setRange] = useState<Range>('all');
  const [notice, setNotice] = useState<string | null>(null);

  const build = () => {
    const now = new Date();
    const since = new Date(now);
    since.setDate(since.getDate() - Number(range === 'all' ? 0 : range) * 7);
    return strengthExport(
      strengthData(useStrength.getState()),
      useStore.getState().sessions,
      now,
      range === 'all' ? undefined : isoDay(since)
    );
  };
  const share = async () => {
    setNotice(null);
    try {
      await Share.share({ message: build() });
    } catch {
      setNotice('Could not share it. Save it as a file instead.');
    }
  };
  const save = async () => {
    setNotice(null);
    try {
      const name = `rivet-strength-${isoDay(new Date())}.md`;
      const result = await saveTextFile(name, build(), 'text/markdown');
      if (!result.canceled) setNotice(`Saved to ${result.location}.`);
    } catch {
      setNotice('Could not save the file. Try picking another folder.');
    }
  };

  return (
    <Screen header={<TopBar />} contentClassName="gap-7">
      <LargeTitle
        title="For Claude"
        sub="Every set, every check-in and your timed hangs in one text that explains itself."
      />
      <Field
        label="What you are training for"
        multiline
        value={goal}
        onChangeText={setGoal}
        placeholder="The goal, old injuries, days a week you can train"
      />
      <Segmented
        accessibilityLabel="How much"
        options={[
          { value: 'all', label: 'Everything' },
          { value: '12', label: '12 weeks' },
          { value: '4', label: '4 weeks' },
        ]}
        value={range}
        onChange={setRange}
      />
      <SettingGroup>
        {Platform.OS === 'web' ? null : (
          <SettingRow
            icon={ShareNetworkIcon}
            title="Share"
            description="Pick the Claude app, or anything else that takes text"
            onPress={() => void share()}
          />
        )}
        <SettingRow
          icon={DownloadSimpleIcon}
          title="Save as a file"
          description="Then attach it to a chat with Claude"
          onPress={() => void save()}
        />
      </SettingGroup>
      {notice ? <Text className="type-sub">{notice}</Text> : null}
    </Screen>
  );
}
